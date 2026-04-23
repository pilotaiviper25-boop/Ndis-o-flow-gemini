-- schema.sql
-- Postgres Database Schema based on the provided GraphQL data models
-- Provider acts as the "tenant" in this system.

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- SUBSCRIPTION TYPE
CREATE TABLE IF NOT EXISTS subscription_type (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    stripe_plan_id VARCHAR(255) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    max_participants INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    features TEXT
);

-- PROVIDER (TENANT)
CREATE TABLE IF NOT EXISTS provider (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    billing_email VARCHAR(255) NOT NULL,
    subscription_type_id UUID NOT NULL REFERENCES subscription_type(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    contact_person VARCHAR(255),
    abn VARCHAR(50)
);

-- USER
CREATE TABLE IF NOT EXISTS "user" (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    firebase_uid VARCHAR(255) UNIQUE NOT NULL,
    display_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    role VARCHAR(50) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    photo_url TEXT,
    ndis_number VARCHAR(50),
    provider_id UUID REFERENCES provider(id) -- The Tenant the user belongs to
);

-- PARTICIPANT
CREATE TABLE IF NOT EXISTS participant (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    first_name VARCHAR(255) NOT NULL,
    last_name VARCHAR(255) NOT NULL,
    ndis_number VARCHAR(50) NOT NULL,
    provider_id UUID NOT NULL REFERENCES provider(id), -- Tenant Context
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    date_of_birth DATE,
    contact_email VARCHAR(255),
    contact_phone VARCHAR(50),
    funding_allocation DECIMAL(10, 2)
);

-- DOCUMENT
CREATE TABLE IF NOT EXISTS document (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    filename VARCHAR(255) NOT NULL,
    file_url TEXT NOT NULL,
    document_type VARCHAR(100) NOT NULL,
    participant_id UUID NOT NULL REFERENCES participant(id),
    provider_id UUID NOT NULL REFERENCES provider(id), -- Tenant Context
    uploaded_by_user_id UUID NOT NULL REFERENCES "user"(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    description TEXT,
    version VARCHAR(50)
);

-- NOTE
CREATE TABLE IF NOT EXISTS note (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    content TEXT NOT NULL,
    note_type VARCHAR(100) NOT NULL,
    participant_id UUID NOT NULL REFERENCES participant(id),
    provider_id UUID NOT NULL REFERENCES provider(id), -- Tenant Context
    author_user_id UUID NOT NULL REFERENCES "user"(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(50) NOT NULL,
    ai_assisted BOOLEAN DEFAULT FALSE,
    approved_by_user_id UUID REFERENCES "user"(id),
    approved_at TIMESTAMP WITH TIME ZONE
);

-- AUDIT LOG ENTRY
CREATE TABLE IF NOT EXISTS audit_log_entry (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    action VARCHAR(255) NOT NULL,
    entity_type VARCHAR(100) NOT NULL,
    entity_id UUID NOT NULL,
    user_id UUID NOT NULL REFERENCES "user"(id),
    provider_id UUID NOT NULL REFERENCES provider(id), -- Tenant Context
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    details TEXT
);
