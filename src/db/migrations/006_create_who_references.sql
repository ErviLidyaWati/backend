-- ============================================================
-- WHO Child Growth Standards - Database Schema
-- ============================================================

-- ============================================================
-- WEIGHT-FOR-AGE (BB/U)
-- ============================================================

CREATE TABLE IF NOT EXISTS who_wfa_boys (
    age_months  INTEGER      PRIMARY KEY,
    l           DECIMAL(10,6) NOT NULL,
    m           DECIMAL(10,6) NOT NULL,
    s           DECIMAL(10,6) NOT NULL,
    sd3neg      DECIMAL(6,1)  NOT NULL,  -- -3 SD
    sd2neg      DECIMAL(6,1)  NOT NULL,  -- -2 SD
    sd1neg      DECIMAL(6,1)  NOT NULL,  -- -1 SD
    sd0         DECIMAL(6,1)  NOT NULL,  -- Median
    sd1         DECIMAL(6,1)  NOT NULL,  -- +1 SD
    sd2         DECIMAL(6,1)  NOT NULL,  -- +2 SD
    sd3         DECIMAL(6,1)  NOT NULL   -- +3 SD
);

CREATE TABLE IF NOT EXISTS who_wfa_girls (
    age_months  INTEGER      PRIMARY KEY,
    l           DECIMAL(10,6) NOT NULL,
    m           DECIMAL(10,6) NOT NULL,
    s           DECIMAL(10,6) NOT NULL,
    sd3neg      DECIMAL(6,1)  NOT NULL,
    sd2neg      DECIMAL(6,1)  NOT NULL,
    sd1neg      DECIMAL(6,1)  NOT NULL,
    sd0         DECIMAL(6,1)  NOT NULL,
    sd1         DECIMAL(6,1)  NOT NULL,
    sd2         DECIMAL(6,1)  NOT NULL,
    sd3         DECIMAL(6,1)  NOT NULL
);

-- ============================================================
-- LENGTH/HEIGHT-FOR-AGE (TB/U atau PB/U)
-- Kolom `sd` = 1 SD absolut (M × S), dipakai untuk konversi z-score ↔ cm
-- ============================================================

CREATE TABLE IF NOT EXISTS who_lhfa_boys (
    age_months  INTEGER      PRIMARY KEY,
    l           DECIMAL(10,6) NOT NULL,
    m           DECIMAL(10,6) NOT NULL,
    s           DECIMAL(10,6) NOT NULL,
    sd          DECIMAL(7,4)  NOT NULL,  -- 1 SD dalam satuan cm
    sd3neg      DECIMAL(6,1)  NOT NULL,
    sd2neg      DECIMAL(6,1)  NOT NULL,
    sd1neg      DECIMAL(6,1)  NOT NULL,
    sd0         DECIMAL(6,1)  NOT NULL,
    sd1         DECIMAL(6,1)  NOT NULL,
    sd2         DECIMAL(6,1)  NOT NULL,
    sd3         DECIMAL(6,1)  NOT NULL
);

CREATE TABLE IF NOT EXISTS who_lhfa_girls (
    age_months  INTEGER      PRIMARY KEY,
    l           DECIMAL(10,6) NOT NULL,
    m           DECIMAL(10,6) NOT NULL,
    s           DECIMAL(10,6) NOT NULL,
    sd          DECIMAL(7,4)  NOT NULL,
    sd3neg      DECIMAL(6,1)  NOT NULL,
    sd2neg      DECIMAL(6,1)  NOT NULL,
    sd1neg      DECIMAL(6,1)  NOT NULL,
    sd0         DECIMAL(6,1)  NOT NULL,
    sd1         DECIMAL(6,1)  NOT NULL,
    sd2         DECIMAL(6,1)  NOT NULL,
    sd3         DECIMAL(6,1)  NOT NULL
);

-- ============================================================
-- BMI-FOR-AGE (IMT/U)
-- ============================================================

CREATE TABLE IF NOT EXISTS who_bmi_boys (
    age_months  INTEGER      PRIMARY KEY,
    l           DECIMAL(10,6) NOT NULL,
    m           DECIMAL(10,6) NOT NULL,
    s           DECIMAL(10,6) NOT NULL,
    sd3neg      DECIMAL(6,1)  NOT NULL,
    sd2neg      DECIMAL(6,1)  NOT NULL,
    sd1neg      DECIMAL(6,1)  NOT NULL,
    sd0         DECIMAL(6,1)  NOT NULL,
    sd1         DECIMAL(6,1)  NOT NULL,
    sd2         DECIMAL(6,1)  NOT NULL,
    sd3         DECIMAL(6,1)  NOT NULL
);

CREATE TABLE IF NOT EXISTS who_bmi_girls (
    age_months  INTEGER      PRIMARY KEY,
    l           DECIMAL(10,6) NOT NULL,
    m           DECIMAL(10,6) NOT NULL,
    s           DECIMAL(10,6) NOT NULL,
    sd3neg      DECIMAL(6,1)  NOT NULL,
    sd2neg      DECIMAL(6,1)  NOT NULL,
    sd1neg      DECIMAL(6,1)  NOT NULL,
    sd0         DECIMAL(6,1)  NOT NULL,
    sd1         DECIMAL(6,1)  NOT NULL,
    sd2         DECIMAL(6,1)  NOT NULL,
    sd3         DECIMAL(6,1)  NOT NULL
);

-- ============================================================
-- WEIGHT-FOR-LENGTH (BB/PB) — 0 s.d. 23 bulan, posisi berbaring
-- Interval: 0.5 cm (45.0 – 110.0 cm)
-- ============================================================

CREATE TABLE IF NOT EXISTS who_wfl_boys (
    length_cm   DECIMAL(5,1)  PRIMARY KEY,
    l           DECIMAL(10,6) NOT NULL,
    m           DECIMAL(10,6) NOT NULL,
    s           DECIMAL(10,6) NOT NULL,
    sd3neg      DECIMAL(6,1)  NOT NULL,
    sd2neg      DECIMAL(6,1)  NOT NULL,
    sd1neg      DECIMAL(6,1)  NOT NULL,
    sd0         DECIMAL(6,1)  NOT NULL,
    sd1         DECIMAL(6,1)  NOT NULL,
    sd2         DECIMAL(6,1)  NOT NULL,
    sd3         DECIMAL(6,1)  NOT NULL
);

CREATE TABLE IF NOT EXISTS who_wfl_girls (
    length_cm   DECIMAL(5,1)  PRIMARY KEY,
    l           DECIMAL(10,6) NOT NULL,
    m           DECIMAL(10,6) NOT NULL,
    s           DECIMAL(10,6) NOT NULL,
    sd3neg      DECIMAL(6,1)  NOT NULL,
    sd2neg      DECIMAL(6,1)  NOT NULL,
    sd1neg      DECIMAL(6,1)  NOT NULL,
    sd0         DECIMAL(6,1)  NOT NULL,
    sd1         DECIMAL(6,1)  NOT NULL,
    sd2         DECIMAL(6,1)  NOT NULL,
    sd3         DECIMAL(6,1)  NOT NULL
);

-- ============================================================
-- WEIGHT-FOR-HEIGHT (BB/TB) — 24 s.d. 60 bulan, posisi berdiri
-- Interval: 0.5 cm (65.0 – 120.0 cm)
-- ============================================================

CREATE TABLE IF NOT EXISTS who_wfh_boys (
    height_cm   DECIMAL(5,1)  PRIMARY KEY,
    l           DECIMAL(10,6) NOT NULL,
    m           DECIMAL(10,6) NOT NULL,
    s           DECIMAL(10,6) NOT NULL,
    sd3neg      DECIMAL(6,1)  NOT NULL,
    sd2neg      DECIMAL(6,1)  NOT NULL,
    sd1neg      DECIMAL(6,1)  NOT NULL,
    sd0         DECIMAL(6,1)  NOT NULL,
    sd1         DECIMAL(6,1)  NOT NULL,
    sd2         DECIMAL(6,1)  NOT NULL,
    sd3         DECIMAL(6,1)  NOT NULL
);

CREATE TABLE IF NOT EXISTS who_wfh_girls (
    height_cm   DECIMAL(5,1)  PRIMARY KEY,
    l           DECIMAL(10,6) NOT NULL,
    m           DECIMAL(10,6) NOT NULL,
    s           DECIMAL(10,6) NOT NULL,
    sd3neg      DECIMAL(6,1)  NOT NULL,
    sd2neg      DECIMAL(6,1)  NOT NULL,
    sd1neg      DECIMAL(6,1)  NOT NULL,
    sd0         DECIMAL(6,1)  NOT NULL,
    sd1         DECIMAL(6,1)  NOT NULL,
    sd2         DECIMAL(6,1)  NOT NULL,
    sd3         DECIMAL(6,1)  NOT NULL
);

-- ============================================================
-- INDEX
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_who_wfl_boys_length  ON who_wfl_boys(length_cm);
CREATE INDEX IF NOT EXISTS idx_who_wfl_girls_length ON who_wfl_girls(length_cm);
CREATE INDEX IF NOT EXISTS idx_who_wfh_boys_height  ON who_wfh_boys(height_cm);
CREATE INDEX IF NOT EXISTS idx_who_wfh_girls_height ON who_wfh_girls(height_cm);