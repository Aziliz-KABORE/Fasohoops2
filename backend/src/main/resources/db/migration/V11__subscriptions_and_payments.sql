-- V11__subscriptions_and_payments.sql
-- Étape 6 — F Subscriptions : abonnements et paiements CinetPay
CREATE TABLE subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    plan_id VARCHAR(100) NOT NULL,
    status VARCHAR(30) NOT NULL CHECK (status IN ('ACTIVE', 'EXPIRED', 'CANCELLED')),
    started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL,
    auto_renew BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX subscriptions_account_idx ON subscriptions(account_id);
CREATE INDEX subscriptions_status_idx ON subscriptions(status);

CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    subscription_id UUID REFERENCES subscriptions(id) ON DELETE SET NULL,
    provider VARCHAR(50) NOT NULL CHECK (provider IN ('CINETPAY')),
    transaction_id VARCHAR(200) NOT NULL UNIQUE,
    amount_fcfa INTEGER NOT NULL CHECK (amount_fcfa > 0),
    status VARCHAR(30) NOT NULL CHECK (status IN ('PENDING', 'SUCCEEDED', 'FAILED', 'EXPIRED')),
    phone_number VARCHAR(30),
    redirect_url VARCHAR(500),
    receipt_number VARCHAR(100),
    idempotency_key VARCHAR(200) UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX payments_account_idx ON payments(account_id);
CREATE INDEX payments_transaction_idx ON payments(transaction_id);
CREATE INDEX payments_idempotency_idx ON payments(idempotency_key);
CREATE INDEX payments_status_idx ON payments(status);