-- =========================
-- Reset and recreate schema
-- WARNING: This deletes everything in the public schema.
-- =========================

DROP SCHEMA IF EXISTS public CASCADE;
CREATE SCHEMA public AUTHORIZATION pg_database_owner;
GRANT ALL ON SCHEMA public TO pg_database_owner;
GRANT USAGE ON SCHEMA public TO PUBLIC;
COMMENT ON SCHEMA public IS 'standard public schema';
SET search_path TO public;

DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM pg_available_extensions
        WHERE name = 'vector'
    ) THEN
        EXECUTE 'CREATE EXTENSION IF NOT EXISTS vector';
    ELSE
        RAISE NOTICE 'pgvector extension is not installed, so CREATE EXTENSION vector was skipped.';
    END IF;
END
$$;

-- public.ai_prompts definition

-- Drop table

-- DROP TABLE ai_prompts;

CREATE TABLE ai_prompts (
	prompt_id bigserial NOT NULL,
	feature_type varchar(50) NOT NULL,
	prompt_template text NOT NULL,
	description text NULL,
	"version" int4 DEFAULT 1 NULL,
	is_active bool DEFAULT true NULL,
	created_at timestamp DEFAULT now() NULL,
	CONSTRAINT ai_prompts_pkey PRIMARY KEY (prompt_id),
	CONSTRAINT chk_prompt_feature CHECK (((feature_type)::text = ANY (ARRAY['summary'::text, 'alignment'::text, 'study_diff'::text, 'table'::text, 'mindmap'::text, 'flashcard'::text, 'infographic'::text, 'tutor'::text, 'chat'::text, 'quiz'::text])))
);


-- public.badges definition

-- Drop table

-- DROP TABLE badges;

CREATE TABLE badges (
	badge_id bigserial NOT NULL,
	code varchar(60) NOT NULL,
	"name" varchar(100) NOT NULL,
	description text NOT NULL,
	category varchar(20) NOT NULL,
	icon_key varchar(50) DEFAULT 'badge'::character varying NOT NULL,
	rarity varchar(20) DEFAULT 'COMMON'::character varying NOT NULL,
	is_active bool DEFAULT true NOT NULL,
	created_at timestamp DEFAULT now() NOT NULL,
	updated_at timestamp DEFAULT now() NOT NULL,
	CONSTRAINT badges_category_check CHECK (((category)::text = ANY ((ARRAY['ONBOARDING'::character varying, 'DOC'::character varying, 'ANALYSIS'::character varying, 'QUIZ'::character varying, 'STREAK'::character varying])::text[]))),
	CONSTRAINT badges_code_key UNIQUE (code),
	CONSTRAINT badges_pkey PRIMARY KEY (badge_id),
	CONSTRAINT badges_rarity_check CHECK (((rarity)::text = ANY ((ARRAY['COMMON'::character varying, 'RARE'::character varying, 'EPIC'::character varying, 'LEGENDARY'::character varying])::text[])))
);


-- public.users definition

-- Drop table

-- DROP TABLE users;

CREATE TABLE users (
	user_id bigserial NOT NULL,
	email varchar(255) NOT NULL,
	password_hash varchar(255) NOT NULL,
	"name" varchar(50) NOT NULL,
	created_at timestamp DEFAULT CURRENT_TIMESTAMP NULL,
	CONSTRAINT users_email_key UNIQUE (email),
	CONSTRAINT users_pkey PRIMARY KEY (user_id)
);


-- public.missions definition

-- Drop table

-- DROP TABLE missions;

CREATE TABLE missions (
	mission_id bigserial NOT NULL,
	badge_id int8 NOT NULL,
	metric_key varchar(40) NOT NULL,
	target_value int4 NOT NULL,
	calc_type varchar(10) NOT NULL,
	is_active bool DEFAULT true NOT NULL,
	created_at timestamp DEFAULT now() NOT NULL,
	updated_at timestamp DEFAULT now() NOT NULL,
	CONSTRAINT missions_badge_id_key UNIQUE (badge_id),
	CONSTRAINT missions_calc_type_check CHECK (((calc_type)::text = ANY ((ARRAY['COUNT'::character varying, 'STREAK'::character varying])::text[]))),
	CONSTRAINT missions_pkey PRIMARY KEY (mission_id),
	CONSTRAINT missions_target_value_check CHECK ((target_value > 0)),
	CONSTRAINT missions_badge_id_fkey FOREIGN KEY (badge_id) REFERENCES badges(badge_id) ON DELETE CASCADE
);
CREATE INDEX idx_missions_metric ON public.missions USING btree (metric_key);


-- public.subjects definition

-- Drop table

-- DROP TABLE subjects;

CREATE TABLE subjects (
	subject_id bigserial NOT NULL,
	user_id int8 NOT NULL,
	subject_name varchar(100) NOT NULL,
	created_at timestamp DEFAULT CURRENT_TIMESTAMP NULL,
	learning_goal varchar(50) DEFAULT 'BASIC'::character varying NOT NULL,
	learning_style varchar(50) DEFAULT 'PDF'::character varying NOT NULL,
	keywords jsonb NULL,
	CONSTRAINT chk_learning_goal CHECK (((learning_goal)::text = ANY ((ARRAY['A_PLUS'::character varying, 'EXAM'::character varying, 'BASIC'::character varying])::text[]))),
	CONSTRAINT chk_learning_style CHECK (((learning_style)::text = ANY ((ARRAY['PDF'::character varying, 'VIDEO'::character varying, 'AUDIO'::character varying])::text[]))),
	CONSTRAINT subjects_pkey PRIMARY KEY (subject_id),
	CONSTRAINT fk_subject_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);


-- public.user_badges definition

-- Drop table

-- DROP TABLE user_badges;

CREATE TABLE user_badges (
	user_badge_id bigserial NOT NULL,
	user_id int8 NOT NULL,
	badge_id int8 NOT NULL,
	earned_at timestamp DEFAULT now() NOT NULL,
	earned_reason varchar(20) DEFAULT 'MISSION'::character varying NOT NULL,
	CONSTRAINT user_badges_earned_reason_check CHECK (((earned_reason)::text = ANY ((ARRAY['MISSION'::character varying, 'ADMIN'::character varying, 'EVENT'::character varying])::text[]))),
	CONSTRAINT user_badges_pkey PRIMARY KEY (user_badge_id),
	CONSTRAINT user_badges_user_id_badge_id_key UNIQUE (user_id, badge_id),
	CONSTRAINT user_badges_badge_id_fkey FOREIGN KEY (badge_id) REFERENCES badges(badge_id) ON DELETE CASCADE,
	CONSTRAINT user_badges_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);
CREATE INDEX idx_user_badges_user ON public.user_badges USING btree (user_id);


-- public.user_missions definition

-- Drop table

-- DROP TABLE user_missions;

CREATE TABLE user_missions (
	user_mission_id bigserial NOT NULL,
	user_id int8 NOT NULL,
	mission_id int8 NOT NULL,
	status varchar(20) DEFAULT 'ACTIVE'::character varying NOT NULL,
	current_value int4 DEFAULT 0 NOT NULL,
	started_at timestamp DEFAULT now() NOT NULL,
	completed_at timestamp NULL,
	last_updated_at timestamp DEFAULT now() NOT NULL,
	CONSTRAINT user_missions_current_value_check CHECK ((current_value >= 0)),
	CONSTRAINT user_missions_pkey PRIMARY KEY (user_mission_id),
	CONSTRAINT user_missions_status_check CHECK (((status)::text = ANY ((ARRAY['ACTIVE'::character varying, 'COMPLETED'::character varying])::text[]))),
	CONSTRAINT user_missions_user_id_mission_id_key UNIQUE (user_id, mission_id),
	CONSTRAINT user_missions_mission_id_fkey FOREIGN KEY (mission_id) REFERENCES missions(mission_id) ON DELETE CASCADE,
	CONSTRAINT user_missions_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);
CREATE INDEX idx_user_missions_user_status ON public.user_missions USING btree (user_id, status);


-- public.documents definition

-- Drop table

-- DROP TABLE documents;

CREATE TABLE documents (
	document_id bigserial NOT NULL,
	user_id int8 NOT NULL,
	subject_id int8 NULL,
	title text NOT NULL,
	original_filename text NOT NULL,
	stored_filename text NOT NULL,
	file_path text NOT NULL,
	file_type text NOT NULL,
	mime_type text NULL,
	file_size int8 NULL,
	processing_status text DEFAULT 'uploaded'::text NOT NULL,
	created_at timestamp DEFAULT now() NULL,
	processed_at timestamp NULL,
	duration int4 NULL,
	thumbnail_path text NULL,
	document_type varchar(20) NULL,
	CONSTRAINT documents_pkey PRIMARY KEY (document_id),
	CONSTRAINT documents_processing_status_check CHECK ((processing_status = ANY (ARRAY['uploaded'::text, 'processing'::text, 'completed'::text, 'failed'::text]))),
	CONSTRAINT documents_subject_id_fkey FOREIGN KEY (subject_id) REFERENCES subjects(subject_id) ON DELETE SET NULL,
	CONSTRAINT documents_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);
CREATE INDEX idx_documents_subject_id ON public.documents USING btree (subject_id);
CREATE INDEX idx_documents_user_id ON public.documents USING btree (user_id);


-- public.media_segments definition

-- Drop table

-- DROP TABLE media_segments;

CREATE TABLE media_segments (
	segment_id bigserial NOT NULL,
	document_id int8 NULL,
	start_time int4 NULL,
	end_time int4 NULL,
	transcript text NULL,
	CONSTRAINT chk_time_range CHECK ((end_time > start_time)),
	CONSTRAINT media_segments_pkey PRIMARY KEY (segment_id),
	CONSTRAINT uq_segment UNIQUE (document_id, start_time, end_time),
	CONSTRAINT media_segments_document_id_fkey FOREIGN KEY (document_id) REFERENCES documents(document_id) ON DELETE CASCADE
);


-- public.mindmaps definition

-- Drop table

-- DROP TABLE mindmaps;

CREATE TABLE mindmaps (
	mindmap_id bigserial NOT NULL,
	document_id int8 NOT NULL,
	title text NULL,
	mindmap_data jsonb NOT NULL,
	created_at timestamp DEFAULT now() NULL,
	CONSTRAINT mindmaps_pkey PRIMARY KEY (mindmap_id),
	CONSTRAINT mindmaps_document_id_fkey FOREIGN KEY (document_id) REFERENCES documents(document_id) ON DELETE CASCADE
);
CREATE INDEX idx_mindmaps_document_id ON public.mindmaps USING btree (document_id);


-- public.quiz_sessions definition

-- Drop table

-- DROP TABLE quiz_sessions;

CREATE TABLE quiz_sessions (
	session_id bigserial NOT NULL,
	user_id int8 NOT NULL,
	subject_id int8 NOT NULL,
	status varchar(20) DEFAULT 'IN_PROGRESS'::character varying NOT NULL,
	total_questions int4 NOT NULL,
	correct_count int4 DEFAULT 0 NULL,
	accuracy_rate numeric(5, 2) DEFAULT 0.00 NULL,
	total_time_seconds int4 DEFAULT 0 NULL,
	started_at timestamp DEFAULT CURRENT_TIMESTAMP NULL,
	finished_at timestamp NULL,
	CONSTRAINT chk_status CHECK (((status)::text = ANY ((ARRAY['IN_PROGRESS'::character varying, 'COMPLETED'::character varying])::text[]))),
	CONSTRAINT quiz_sessions_pkey PRIMARY KEY (session_id),
	CONSTRAINT fk_subject FOREIGN KEY (subject_id) REFERENCES subjects(subject_id) ON DELETE CASCADE,
	CONSTRAINT fk_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);
CREATE INDEX idx_quiz_sessions_user_id ON public.quiz_sessions USING btree (user_id);


-- public.study_logs definition

-- Drop table

-- DROP TABLE study_logs;

CREATE TABLE study_logs (
	log_id bigserial NOT NULL,
	user_id int8 NOT NULL,
	subject_id int8 NULL,
	document_id int8 NULL,
	activity_type varchar(50) NOT NULL,
	start_time timestamp DEFAULT now() NULL,
	end_time timestamp NULL,
	duration_seconds int4 DEFAULT 0 NULL,
	CONSTRAINT chk_study_logs_activity_type CHECK (((activity_type)::text = ANY ((ARRAY['reading'::character varying, 'watching'::character varying, 'quiz'::character varying, 'flashcard'::character varying])::text[]))),
	CONSTRAINT study_logs_pkey PRIMARY KEY (log_id),
	CONSTRAINT study_logs_document_id_fkey FOREIGN KEY (document_id) REFERENCES documents(document_id) ON DELETE CASCADE,
	CONSTRAINT study_logs_subject_id_fkey FOREIGN KEY (subject_id) REFERENCES subjects(subject_id) ON DELETE SET NULL,
	CONSTRAINT study_logs_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);
CREATE INDEX idx_study_logs_user_id ON public.study_logs USING btree (user_id);


-- public.study_tables definition

-- Drop table

-- DROP TABLE study_tables;

CREATE TABLE study_tables (
	table_id bigserial NOT NULL,
	document_id int8 NOT NULL,
	title text NULL,
	table_data jsonb NOT NULL,
	created_at timestamp DEFAULT now() NULL,
	CONSTRAINT tables_pkey PRIMARY KEY (table_id),
	CONSTRAINT tables_document_id_fkey FOREIGN KEY (document_id) REFERENCES documents(document_id) ON DELETE CASCADE
);


-- public.tutor_reports definition

-- Drop table

-- DROP TABLE tutor_reports;

CREATE TABLE tutor_reports (
	report_id bigserial NOT NULL,
	session_id int8 NOT NULL,
	strengths text NULL,
	weaknesses text NULL,
	tutor_feedback text NULL,
	recommended_review text NULL,
	created_at timestamp DEFAULT now() NULL,
	CONSTRAINT tutor_reports_pkey PRIMARY KEY (report_id),
	CONSTRAINT tutor_reports_session_id_fkey FOREIGN KEY (session_id) REFERENCES quiz_sessions(session_id) ON DELETE CASCADE
);
CREATE INDEX idx_tutor_reports_session_id ON public.tutor_reports USING btree (session_id);


-- public.ai_logs definition

-- Drop table

-- DROP TABLE ai_logs;

CREATE TABLE ai_logs (
	log_id bigserial NOT NULL,
	user_id int8 NOT NULL,
	document_id int8 NULL,
	feature_type varchar(50) NOT NULL,
	status varchar(20) DEFAULT 'PROCESSING'::character varying NOT NULL,
	prompt text NULL,
	response text NULL,
	created_at timestamp DEFAULT now() NULL,
	CONSTRAINT ai_logs_pkey PRIMARY KEY (log_id),
	CONSTRAINT chk_ai_feature CHECK (((feature_type)::text = ANY (ARRAY['summary'::text, 'alignment'::text, 'study_diff'::text, 'table'::text, 'mindmap'::text, 'flashcard'::text, 'infographic'::text, 'tutor'::text, 'chat'::text, 'quiz'::text]))),
	CONSTRAINT chk_ai_logs_status CHECK (((status)::text = ANY ((ARRAY['PROCESSING'::character varying, 'SUCCESS'::character varying, 'FAILED'::character varying])::text[]))),
	CONSTRAINT ai_logs_document_id_fkey FOREIGN KEY (document_id) REFERENCES documents(document_id) ON DELETE SET NULL,
	CONSTRAINT ai_logs_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);
CREATE INDEX idx_ai_logs_document_id ON public.ai_logs USING btree (document_id);
CREATE INDEX idx_ai_logs_user_id ON public.ai_logs USING btree (user_id);


-- public.chat_sessions definition

-- Drop table

-- DROP TABLE chat_sessions;

CREATE TABLE chat_sessions (
	chat_id bigserial NOT NULL,
	user_id int8 NOT NULL,
	document_id int8 NULL,
	created_at timestamp DEFAULT now() NULL,
	CONSTRAINT chat_sessions_pkey PRIMARY KEY (chat_id),
	CONSTRAINT chat_sessions_document_id_fkey FOREIGN KEY (document_id) REFERENCES documents(document_id) ON DELETE CASCADE,
	CONSTRAINT chat_sessions_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);
CREATE INDEX idx_chat_sessions_user_id ON public.chat_sessions USING btree (user_id);


-- public.document_chunks definition

-- Drop table

-- DROP TABLE document_chunks;

CREATE TABLE document_chunks (
	chunk_id bigserial NOT NULL,
	document_id int8 NOT NULL,
	"content" text NOT NULL,
	chunk_order int4 NOT NULL,
	start_time_offset int4 NULL,
	end_time_offset int4 NULL,
	page_number int4 NULL,
	char_count int4 NULL,
	created_at timestamp DEFAULT now() NULL,
	start_char_offset int4 NULL,
	end_char_offset int4 NULL,
	CONSTRAINT document_chunks_pkey PRIMARY KEY (chunk_id),
	CONSTRAINT unique_chunk_order_per_doc UNIQUE (document_id, chunk_order),
	CONSTRAINT document_chunks_document_id_fkey FOREIGN KEY (document_id) REFERENCES documents(document_id) ON DELETE CASCADE
);
CREATE INDEX idx_chunks_document_id ON public.document_chunks USING btree (document_id);



CREATE OR REPLACE FUNCTION public.update_char_count()
RETURNS trigger
LANGUAGE plpgsql
AS $function$
BEGIN
    NEW.char_count := LENGTH(NEW.content);
    RETURN NEW;
END;
$function$;

-- Table Triggers

create trigger trg_update_char_count before
insert
    or
update
    on
    public.document_chunks for each row execute function update_char_count();


-- public.document_texts definition

-- Drop table

-- DROP TABLE document_texts;

CREATE TABLE document_texts (
	document_id int8 NOT NULL,
	original_text text NULL,
	cleaned_text text NULL,
	text_length int4 NULL,
	"language" varchar(20) NULL,
	created_at timestamp DEFAULT now() NULL,
	CONSTRAINT document_texts_pkey PRIMARY KEY (document_id),
	CONSTRAINT document_texts_document_id_fkey FOREIGN KEY (document_id) REFERENCES documents(document_id) ON DELETE CASCADE
);


-- public.flashcards definition

-- Drop table

-- DROP TABLE flashcards;

CREATE TABLE flashcards (
	card_id bigserial NOT NULL,
	user_id int8 NOT NULL,
	subject_id int8 NULL,
	document_id int8 NULL,
	front_text text NOT NULL,
	back_text text NOT NULL,
	is_memorized bool DEFAULT false NULL,
	priority int4 DEFAULT 1 NULL,
	last_reviewed_at timestamp NULL,
	created_at timestamp DEFAULT now() NULL,
	chunk_id int8 NULL,
	CONSTRAINT flashcards_pkey PRIMARY KEY (card_id),
	CONSTRAINT flashcards_chunk_id_fkey FOREIGN KEY (chunk_id) REFERENCES document_chunks(chunk_id) ON DELETE SET NULL,
	CONSTRAINT flashcards_document_id_fkey FOREIGN KEY (document_id) REFERENCES documents(document_id) ON DELETE CASCADE,
	CONSTRAINT flashcards_subject_id_fkey FOREIGN KEY (subject_id) REFERENCES subjects(subject_id) ON DELETE SET NULL,
	CONSTRAINT flashcards_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);
CREATE INDEX idx_flashcards_chunk_id ON public.flashcards USING btree (chunk_id);
CREATE INDEX idx_flashcards_document_id ON public.flashcards USING btree (document_id);
CREATE INDEX idx_flashcards_user_id ON public.flashcards USING btree (user_id);


-- public.quizzes definition

-- Drop table

-- DROP TABLE quizzes;

CREATE TABLE quizzes (
	quiz_id bigserial NOT NULL,
	document_id int8 NOT NULL,
	chunk_id int8 NULL,
	question text NOT NULL,
	"options" jsonb NOT NULL,
	answer text NOT NULL,
	explanation text NULL,
	difficulty_level int4 DEFAULT 1 NULL,
	created_at timestamp DEFAULT now() NULL,
	CONSTRAINT chk_difficulty CHECK (((difficulty_level >= 1) AND (difficulty_level <= 3))),
	CONSTRAINT quizzes_pkey PRIMARY KEY (quiz_id),
	CONSTRAINT quizzes_chunk_id_fkey FOREIGN KEY (chunk_id) REFERENCES document_chunks(chunk_id) ON DELETE SET NULL,
	CONSTRAINT quizzes_document_id_fkey FOREIGN KEY (document_id) REFERENCES documents(document_id) ON DELETE CASCADE
);
CREATE INDEX idx_quizzes_document_id ON public.quizzes USING btree (document_id);


-- public.study_diffs definition

-- Drop table

-- DROP TABLE study_diffs;

CREATE TABLE study_diffs (
	diff_id bigserial NOT NULL,
	user_id int8 NOT NULL,
	source_chunk_id int8 NOT NULL,
	target_chunk_id int8 NOT NULL,
	added_info text NULL,
	explanation_style text NULL,
	diff_summary text NOT NULL,
	ai_log_id int8 NULL,
	created_at timestamp DEFAULT now() NULL,
	CONSTRAINT chk_different_chunks CHECK ((source_chunk_id <> target_chunk_id)),
	CONSTRAINT study_diffs_pkey PRIMARY KEY (diff_id),
	CONSTRAINT uq_source_target_pair UNIQUE (source_chunk_id, target_chunk_id),
	CONSTRAINT fk_diff_ai_log FOREIGN KEY (ai_log_id) REFERENCES ai_logs(log_id) ON DELETE SET NULL,
	CONSTRAINT fk_diff_source FOREIGN KEY (source_chunk_id) REFERENCES document_chunks(chunk_id) ON DELETE CASCADE,
	CONSTRAINT fk_diff_target FOREIGN KEY (target_chunk_id) REFERENCES document_chunks(chunk_id) ON DELETE CASCADE,
	CONSTRAINT fk_diff_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);
CREATE INDEX idx_study_diffs_created_at ON public.study_diffs USING btree (created_at DESC);
CREATE INDEX idx_study_diffs_source ON public.study_diffs USING btree (source_chunk_id);
CREATE INDEX idx_study_diffs_target ON public.study_diffs USING btree (target_chunk_id);
CREATE INDEX idx_study_diffs_user ON public.study_diffs USING btree (user_id);


-- public.summaries definition

-- Drop table

-- DROP TABLE summaries;

CREATE TABLE summaries (
	summary_id bigserial NOT NULL,
	document_id int8 NOT NULL,
	summary_text text NOT NULL,
	summary_type varchar(20) DEFAULT 'overall'::character varying NULL,
	start_time_offset int4 NULL,
	end_time_offset int4 NULL,
	created_at timestamp DEFAULT now() NULL,
	keywords jsonb NULL,
	chunk_id int8 NULL,
	CONSTRAINT chk_summary_type CHECK (((summary_type)::text = ANY ((ARRAY['overall'::character varying, 'section'::character varying])::text[]))),
	CONSTRAINT summaries_pkey PRIMARY KEY (summary_id),
	CONSTRAINT summaries_chunk_id_fkey FOREIGN KEY (chunk_id) REFERENCES document_chunks(chunk_id) ON DELETE SET NULL,
	CONSTRAINT summaries_document_id_fkey FOREIGN KEY (document_id) REFERENCES documents(document_id) ON DELETE CASCADE
);
CREATE INDEX idx_summaries_chunk_id ON public.summaries USING btree (chunk_id);
CREATE INDEX idx_summaries_document_id ON public.summaries USING btree (document_id);


-- public.chat_messages definition

-- Drop table

-- DROP TABLE chat_messages;

CREATE TABLE chat_messages (
	message_id bigserial NOT NULL,
	chat_id int8 NOT NULL,
	"role" varchar(20) NOT NULL,
	"content" text NOT NULL,
	created_at timestamp DEFAULT now() NULL,
	CONSTRAINT chat_messages_pkey PRIMARY KEY (message_id),
	CONSTRAINT chat_messages_role_check CHECK (((role)::text = ANY ((ARRAY['user'::character varying, 'assistant'::character varying, 'system'::character varying])::text[]))),
	CONSTRAINT chat_messages_chat_id_fkey FOREIGN KEY (chat_id) REFERENCES chat_sessions(chat_id) ON DELETE CASCADE
);
CREATE INDEX idx_chat_messages_chat_id ON public.chat_messages USING btree (chat_id);


-- public.content_alignments definition

-- Drop table

-- DROP TABLE content_alignments;

CREATE TABLE content_alignments (
	alignment_id bigserial NOT NULL,
	source_chunk_id int8 NULL,
	target_segment_id int8 NULL,
	similarity_score float8 NULL,
	CONSTRAINT content_alignments_pkey PRIMARY KEY (alignment_id),
	CONSTRAINT content_alignments_source_chunk_id_fkey FOREIGN KEY (source_chunk_id) REFERENCES document_chunks(chunk_id) ON DELETE CASCADE,
	CONSTRAINT content_alignments_target_segment_id_fkey FOREIGN KEY (target_segment_id) REFERENCES media_segments(segment_id) ON DELETE CASCADE
);
CREATE INDEX idx_content_alignments_source ON public.content_alignments USING btree (source_chunk_id);
CREATE INDEX idx_content_alignments_target ON public.content_alignments USING btree (target_segment_id);


-- public.message_sources definition

-- Drop table

-- DROP TABLE message_sources;

CREATE TABLE message_sources (
	source_id bigserial NOT NULL,
	message_id int8 NOT NULL,
	chunk_id int8 NOT NULL,
	CONSTRAINT message_sources_pkey PRIMARY KEY (source_id),
	CONSTRAINT uq_message_chunk UNIQUE (message_id, chunk_id),
	CONSTRAINT message_sources_chunk_id_fkey FOREIGN KEY (chunk_id) REFERENCES document_chunks(chunk_id) ON DELETE CASCADE,
	CONSTRAINT message_sources_message_id_fkey FOREIGN KEY (message_id) REFERENCES chat_messages(message_id) ON DELETE CASCADE
);
CREATE INDEX idx_message_sources_message_id ON public.message_sources USING btree (message_id);


-- public.quiz_results definition

-- Drop table

-- DROP TABLE quiz_results;

CREATE TABLE quiz_results (
	result_id bigserial NOT NULL,
	user_id int8 NOT NULL,
	quiz_id int8 NOT NULL,
	selected_answer text NULL,
	is_correct bool NULL,
	solved_at timestamp DEFAULT now() NULL,
	session_id int8 NOT NULL,
	CONSTRAINT quiz_results_pkey PRIMARY KEY (result_id),
	CONSTRAINT uq_session_quiz UNIQUE (session_id, quiz_id),
	CONSTRAINT fk_results_quiz FOREIGN KEY (quiz_id) REFERENCES quizzes(quiz_id) ON DELETE CASCADE,
	CONSTRAINT fk_results_session FOREIGN KEY (session_id) REFERENCES quiz_sessions(session_id) ON DELETE CASCADE,
	CONSTRAINT quiz_results_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);
