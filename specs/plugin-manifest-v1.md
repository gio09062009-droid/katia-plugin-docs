# Katia Plugin Manifest v1

<badge>Proposed canonical contract</badge>

## Status and compatibility

This specification consolidates the proposed Runtime validator contract. It is a versioned contract proposal, not evidence that the Store, SDK, Worker, or deployed D1 services already implement it. Adoption requires reviewed changes in each repository and compatibility tests.

Schema version is the integer `1`. Unknown fields are rejected. The exact UTF-8 manifest bytes are the signed payload; consumers must verify the Ed25519 signature over those exact bytes before parsing or acting on the manifest.

## Required fields

| Field | Rule |
|---|---|
| `schema` | Exactly `1`. |
| `pluginId` | Lowercase reverse-domain identifier, maximum 128 characters. |
| `version` | Semantic Versioning 2.0.0 string, maximum 128 characters. |
| `packageDigest` | Canonical lowercase `sha256:` followed by 64 hexadecimal characters. |
| `permissions` | 1–32 unique permission identifiers. |

## Optional fields

- `actions`: up to 64 unique action declarations. Each declaration has exactly `id` and `requiredPermissions`. An empty list is valid. If omitted or empty, the plugin declares no callable actions.
- `name`: non-whitespace display name, up to 80 characters.
- `description`: up to 500 characters.

Every action's `requiredPermissions` must be a subset of the manifest's top-level `permissions`. This cross-field constraint is enforced by the semantic validator in addition to JSON Schema validation.

## Permission and action semantics

Permission identifiers are names, not grants. A manifest may request a permission; the user/installer must separately grant it. An action may use only permissions both declared in the signed manifest and granted to the installation.

Action IDs are plugin-scoped. A trusted action record must match the signed declaration's ID and required-permission set. Runtime authorization is checked on every action invocation.

A plugin with no action declarations can still be listed or installed, but it cannot invoke any action through the Runtime dispatcher.

## Package digest and archive policy

The digest covers the exact ZIP package bytes. The Runtime's current proposed default archive inspection limits are:

- Archive: 25 MiB maximum.
- Entries: 500 maximum.
- Per-file uncompressed size: 5 MiB maximum.
- Total uncompressed size: 50 MiB maximum.
- Per-entry compression ratio: 100:1 maximum.
- Path: 1,024 UTF-8 bytes maximum; 255 bytes per segment; 16 segments maximum.

Archive inspection rejects path traversal, absolute/drive/backslash paths, duplicate and case-colliding names, file/directory conflicts, symlinks, special/privileged files, Windows reparse points, encrypted entries, unsupported methods/features, ZIP64, malformed headers, and overlapping entries.

The current Runtime prototype decompresses into bounded memory only. It does not write files, execute package code, or provide a sandbox.

## Example

```json
{
  "schema": 1,
  "pluginId": "com.example.katia.weather",
  "version": "1.0.0",
  "packageDigest": "sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  "permissions": ["katia.weather.read"],
  "actions": [
    {
      "id": "forecast.read",
      "requiredPermissions": ["katia.weather.read"]
    }
  ],
  "name": "Weather",
  "description": "A sample plugin manifest."
}
```

## Validation order

1. Enforce manifest byte-size limit.
2. Verify Ed25519 signature over exact manifest bytes using an authenticated, pinned key.
3. Parse strict UTF-8 JSON.
4. Validate JSON Schema and semantic cross-field rules.
5. Verify package SHA-256 digest.
6. Inspect and decompress the ZIP under resource and path limits.
7. Compare the signed action catalog with trusted Store records.
8. Keep installation disabled until separate consent and authorization checks succeed.

## Normative implementation notes

- Reject unknown properties and malformed/duplicate identifiers.
- Do not treat CORS, a manifest signature, or a package digest as user authorization.
- Do not execute plugin-provided JavaScript in the host Runtime.
- Do not infer permissions from an action name or UI label.
- Do not let the Store mutate a published manifest/package version in place.
- Revocation and approval state must be authenticated and rechecked at activation and invocation.
