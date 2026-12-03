# Katia Plugin Ecosystem — Specifications

This repository is the documentation and contract source for the Katia Plugin Ecosystem.

## Current specifications

- [Plugin Manifest v1](specs/plugin-manifest-v1.md) — proposed signed manifest contract.
- [JSON Schema](specs/plugin-manifest-v1.schema.json) — machine-readable schema for structural validation.

## Status

The manifest contract is proposed and is being reconciled with the Runtime, Store, SDK, and Worker repositories. A document in this repository does not imply that every service already implements it. Production adoption requires repository-specific implementation, compatibility tests, authenticated registry records, and independent security review.

## Security boundary

A valid signature proves that a trusted signing key signed exact bytes; it does not grant permissions or make plugin code safe. User consent, approval status, permission enforcement, archive limits, and execution isolation remain separate controls.
