# ADR-0005: Deterministic risk engine

**Status**: accepted

Risk is computed by explicit rules (R001–R007) with fixed precedence —
never by an LLM score. Every assessment stores coded reasons + evidence ids,
making it explainable and auditable.

Rationale: judges and customers need trustworthy explanations; Rovo narrates
reasons but cannot fabricate or alter the underlying assessment.
