CREATE TABLE IF NOT EXISTS growth_entries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    child_id UUID NOT NULL REFERENCES children(id) ON DELETE CASCADE,
    measurement_date DATE NOT NULL,
    age_months INTEGER NOT NULL,
    weight_kg DECIMAL(5,2) NOT NULL,
    height_cm DECIMAL(5,2) NOT NULL,
    head_circumference_cm DECIMAL(5,2),
    z_score_wfa DECIMAL(5,2),
    z_score_lhfa DECIMAL(5,2),
    z_score_wfl DECIMAL(5,2),
    z_score_bmi DECIMAL(5,2),
    status_gizi VARCHAR(50),
    recommendations TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_growth_entries_child_id ON growth_entries(child_id);
CREATE INDEX idx_growth_entries_measurement_date ON growth_entries(measurement_date);
CREATE INDEX idx_growth_entries_created_at ON growth_entries(created_at);