-- public.chat_history definition

-- Drop table

-- DROP TABLE public.chat_history;

CREATE TABLE public.chat_history (
	id serial4 NOT NULL,
	username text NOT NULL,
	"role" text NOT NULL,
	"content" text NOT NULL,
	query text NULL,
	"module" text NULL,
	tabla json NULL,
	creationdate timestamptz DEFAULT now() NULL,
	roomid varchar NOT NULL,
	referenciaroom varchar NULL,
	creationdateroom timestamptz NULL,
	CONSTRAINT chat_history_pkey PRIMARY KEY (id)
);
CREATE INDEX chat_history_username_idx ON public.chat_history USING btree (username);

-- Column storage

ALTER TABLE public.chat_history ALTER COLUMN roomid SET STORAGE MAIN;