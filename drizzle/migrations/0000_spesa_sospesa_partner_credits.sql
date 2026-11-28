CREATE TABLE public.partner_spesa_accounts (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), nome text NOT NULL, citta text NOT NULL,
 tipo text NOT NULL CHECK (tipo IN ('associazione','negozio')), code_hash text NOT NULL UNIQUE,
 attivo boolean NOT NULL DEFAULT true, created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.partner_spesa_accounts TO service_role;
ALTER TABLE public.partner_spesa_accounts ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.partner_spesa_sessions (
 token_hash text PRIMARY KEY, partner_id uuid NOT NULL REFERENCES public.partner_spesa_accounts(id) ON DELETE CASCADE,
 expires_at timestamptz NOT NULL DEFAULT (now() + interval '8 hours')
);
GRANT ALL ON public.partner_spesa_sessions TO service_role;
ALTER TABLE public.partner_spesa_sessions ENABLE ROW LEVEL SECURITY;
CREATE INDEX partner_spesa_sessions_partner_idx ON public.partner_spesa_sessions(partner_id);
CREATE TABLE public.partner_spesa_login_limits (
 key_hash text PRIMARY KEY, attempts integer NOT NULL DEFAULT 0, window_start timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.partner_spesa_login_limits TO service_role;
ALTER TABLE public.partner_spesa_login_limits ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.donazioni (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), stripe_session_id text NOT NULL UNIQUE,
 importo_centesimi integer NOT NULL CHECK (importo_centesimi >= 200), valuta text NOT NULL DEFAULT 'eur' CHECK (valuta = 'eur'),
 citta text NOT NULL, ambiente text NOT NULL DEFAULT 'sandbox' CHECK (ambiente = 'sandbox'),
 stato text NOT NULL DEFAULT 'pagata' CHECK (stato = 'pagata'), created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.donazioni TO service_role;
ALTER TABLE public.donazioni ENABLE ROW LEVEL SECURITY;
CREATE INDEX donazioni_citta_created_idx ON public.donazioni(citta, created_at DESC);
CREATE TABLE public.crediti_spesa (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), donazione_id uuid NOT NULL UNIQUE REFERENCES public.donazioni(id),
 importo_centesimi integer NOT NULL CHECK (importo_centesimi >= 200), citta text NOT NULL,
 ambiente text NOT NULL DEFAULT 'sandbox' CHECK (ambiente = 'sandbox'),
 stato text NOT NULL DEFAULT 'disponibile' CHECK (stato IN ('disponibile','assegnato','utilizzato')),
 codice_qr text NOT NULL UNIQUE DEFAULT encode(extensions.gen_random_bytes(32),'hex'),
 associazione_id uuid REFERENCES public.partner_spesa_accounts(id), negozio_id uuid REFERENCES public.partner_spesa_accounts(id),
 assegnato_at timestamptz, scade_at timestamptz, utilizzato_at timestamptz, created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.crediti_spesa TO service_role;
ALTER TABLE public.crediti_spesa ENABLE ROW LEVEL SECURITY;
CREATE INDEX crediti_spesa_citta_stato_idx ON public.crediti_spesa(citta, stato, created_at DESC);
CREATE INDEX crediti_spesa_assoc_idx ON public.crediti_spesa(associazione_id, assegnato_at DESC);
CREATE INDEX crediti_spesa_negozio_idx ON public.crediti_spesa(negozio_id);

CREATE FUNCTION public.issue_partner_spesa_code(p_nome text, p_citta text, p_tipo text DEFAULT 'associazione')
RETURNS TABLE(partner_id uuid, access_code text) LANGUAGE plpgsql SET search_path = public, extensions AS $$
DECLARE v_code text; v_id uuid;
BEGIN
 IF length(trim(p_nome)) NOT BETWEEN 2 AND 200 OR length(trim(p_citta)) NOT BETWEEN 2 AND 120 OR p_tipo NOT IN ('associazione','negozio') THEN RAISE EXCEPTION 'Dati partner non validi'; END IF;
 v_code := encode(gen_random_bytes(24),'hex');
 INSERT INTO partner_spesa_accounts(nome,citta,tipo,code_hash) VALUES(trim(p_nome),trim(p_citta),p_tipo,encode(digest(v_code,'sha256'),'hex')) RETURNING id INTO v_id;
 RETURN QUERY SELECT v_id, v_code;
END $$;
REVOKE ALL ON FUNCTION public.issue_partner_spesa_code(text,text,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.issue_partner_spesa_code(text,text,text) TO service_role;

CREATE FUNCTION public.login_partner_spesa(p_code text, p_key text)
RETURNS jsonb LANGUAGE plpgsql SET search_path = public, extensions AS $$
DECLARE v_partner partner_spesa_accounts; v_attempts integer; v_token text; v_key text;
BEGIN
 IF length(p_key) NOT BETWEEN 1 AND 300 THEN RETURN jsonb_build_object('ok',false); END IF;
 v_key := encode(digest(p_key,'sha256'),'hex');
 INSERT INTO partner_spesa_login_limits(key_hash,attempts) VALUES(v_key,1)
 ON CONFLICT(key_hash) DO UPDATE SET attempts = CASE WHEN partner_spesa_login_limits.window_start < now()-interval '15 minutes' THEN 1 ELSE partner_spesa_login_limits.attempts+1 END,
 window_start = CASE WHEN partner_spesa_login_limits.window_start < now()-interval '15 minutes' THEN now() ELSE partner_spesa_login_limits.window_start END
 RETURNING attempts INTO v_attempts;
 IF v_attempts > 10 THEN RETURN jsonb_build_object('ok',false,'limited',true); END IF;
 IF p_code IS NULL OR length(p_code) <> 48 THEN RETURN jsonb_build_object('ok',false); END IF;
 SELECT * INTO v_partner FROM partner_spesa_accounts WHERE code_hash=encode(digest(lower(trim(p_code)),'sha256'),'hex') AND attivo;
 IF NOT FOUND THEN RETURN jsonb_build_object('ok',false); END IF;
 v_token := encode(gen_random_bytes(32),'hex');
 INSERT INTO partner_spesa_sessions(token_hash,partner_id) VALUES(encode(digest(v_token,'sha256'),'hex'),v_partner.id);
 RETURN jsonb_build_object('ok',true,'token',v_token);
END $$;
REVOKE ALL ON FUNCTION public.login_partner_spesa(text,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.login_partner_spesa(text,text) TO service_role;

CREATE FUNCTION public.partner_spesa_identity(p_token text)
RETURNS public.partner_spesa_accounts LANGUAGE plpgsql SET search_path = public, extensions AS $$
DECLARE v_partner partner_spesa_accounts;
BEGIN
 SELECT a.* INTO v_partner FROM partner_spesa_sessions s JOIN partner_spesa_accounts a ON a.id=s.partner_id
 WHERE s.token_hash=encode(digest(p_token,'sha256'),'hex') AND s.expires_at>now() AND a.attivo;
 IF NOT FOUND THEN RAISE EXCEPTION 'Accesso scaduto o non valido'; END IF;
 RETURN v_partner;
END $$;
REVOKE ALL ON FUNCTION public.partner_spesa_identity(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.partner_spesa_identity(text) TO service_role;

CREATE FUNCTION public.partner_spesa_dashboard(p_token text, p_page integer DEFAULT 0)
RETURNS jsonb LANGUAGE plpgsql SET search_path = public, extensions AS $$
DECLARE v_partner partner_spesa_accounts; v_available jsonb; v_history jsonb; v_counts jsonb;
BEGIN
 v_partner := partner_spesa_identity(p_token);
 IF v_partner.tipo <> 'associazione' THEN RAISE EXCEPTION 'Accesso riservato alle associazioni'; END IF;
 IF p_page NOT BETWEEN 0 AND 10000 THEN RAISE EXCEPTION 'Pagina non valida'; END IF;
 SELECT coalesce(jsonb_agg(to_jsonb(t)),'[]') INTO v_available FROM (
 SELECT id,importo_centesimi,created_at FROM crediti_spesa WHERE lower(trim(citta))=lower(trim(v_partner.citta)) AND stato='disponibile' ORDER BY created_at,id LIMIT 50 OFFSET p_page*50) t;
 SELECT coalesce(jsonb_agg(to_jsonb(t)),'[]') INTO v_history FROM (
 SELECT id,importo_centesimi,codice_qr,assegnato_at,scade_at,utilizzato_at,
 CASE WHEN stato='assegnato' AND scade_at<=now() THEN 'scaduto' ELSE stato END AS stato
 FROM crediti_spesa WHERE associazione_id=v_partner.id ORDER BY assegnato_at DESC,id LIMIT 50 OFFSET p_page*50) t;
 SELECT jsonb_build_object('disponibili',count(*) FILTER(WHERE stato='disponibile' AND lower(trim(citta))=lower(trim(v_partner.citta))),
 'assegnati',count(*) FILTER(WHERE associazione_id=v_partner.id AND stato='assegnato' AND scade_at>now()),
 'utilizzati',count(*) FILTER(WHERE associazione_id=v_partner.id AND stato='utilizzato'),
 'storico',count(*) FILTER(WHERE associazione_id=v_partner.id)) INTO v_counts FROM crediti_spesa;
 RETURN jsonb_build_object('partner',jsonb_build_object('nome',v_partner.nome,'citta',v_partner.citta),'disponibili',v_available,'storico',v_history,'conteggi',v_counts);
END $$;
REVOKE ALL ON FUNCTION public.partner_spesa_dashboard(text,integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.partner_spesa_dashboard(text,integer) TO service_role;

CREATE FUNCTION public.assign_spesa_credit(p_token text, p_credit_id uuid)
RETURNS uuid LANGUAGE plpgsql SET search_path = public, extensions AS $$
DECLARE v_partner partner_spesa_accounts; v_id uuid;
BEGIN
 v_partner := partner_spesa_identity(p_token);
 IF v_partner.tipo <> 'associazione' THEN RAISE EXCEPTION 'Accesso riservato alle associazioni'; END IF;
 UPDATE crediti_spesa SET stato='assegnato',associazione_id=v_partner.id,assegnato_at=now(),scade_at=now()+interval '30 days',codice_qr=encode(gen_random_bytes(32),'hex')
 WHERE id=p_credit_id AND stato='disponibile' AND lower(trim(citta))=lower(trim(v_partner.citta)) RETURNING id INTO v_id;
 IF v_id IS NULL THEN RAISE EXCEPTION 'Credito non più disponibile'; END IF;
 RETURN v_id;
END $$;
REVOKE ALL ON FUNCTION public.assign_spesa_credit(text,uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.assign_spesa_credit(text,uuid) TO service_role;

CREATE FUNCTION public.redeem_spesa_credit(p_token text, p_qr text, p_confirm boolean DEFAULT false)
RETURNS jsonb LANGUAGE plpgsql SET search_path = public, extensions AS $$
DECLARE v_partner partner_spesa_accounts; v_credit crediti_spesa;
BEGIN
 v_partner := partner_spesa_identity(p_token);
 IF v_partner.tipo <> 'negozio' THEN RAISE EXCEPTION 'Accesso riservato ai negozi partner'; END IF;
 SELECT * INTO v_credit FROM crediti_spesa WHERE codice_qr=p_qr AND lower(trim(citta))=lower(trim(v_partner.citta));
 IF NOT FOUND THEN RAISE EXCEPTION 'Credito non valido per questo negozio'; END IF;
 IF p_confirm THEN
 UPDATE crediti_spesa SET stato='utilizzato',negozio_id=v_partner.id,utilizzato_at=now()
 WHERE id=v_credit.id AND stato='assegnato' AND scade_at>now() RETURNING * INTO v_credit;
 IF NOT FOUND THEN RAISE EXCEPTION 'Credito già utilizzato, scaduto o non assegnato'; END IF;
 END IF;
 RETURN jsonb_build_object('importo_centesimi',v_credit.importo_centesimi,'stato',CASE WHEN v_credit.stato='assegnato' AND v_credit.scade_at<=now() THEN 'scaduto' ELSE v_credit.stato END,'scade_at',v_credit.scade_at);
END $$;
REVOKE ALL ON FUNCTION public.redeem_spesa_credit(text,text,boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.redeem_spesa_credit(text,text,boolean) TO service_role;

CREATE FUNCTION public.logout_partner_spesa(p_token text)
RETURNS void LANGUAGE sql SET search_path = public, extensions AS $$ DELETE FROM partner_spesa_sessions WHERE token_hash=encode(digest(p_token,'sha256'),'hex'); $$;
REVOKE ALL ON FUNCTION public.logout_partner_spesa(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.logout_partner_spesa(text) TO service_role;