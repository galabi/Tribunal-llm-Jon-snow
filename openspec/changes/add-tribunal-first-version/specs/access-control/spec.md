# Spec Delta

## Purpose

Limits who can run trials on the published site and keeps the Gemini key and prompts on the server.

## ADDED Requirements

### Requirement: Server-generated access keys
On first start the server SHALL generate a list of random access keys, keep them across restarts, and let the operator list and revoke them from the server.

#### Scenario: Restart
- **WHEN** the server restarts
- **THEN** previously issued keys still work and no new list replaces them

#### Scenario: Revoked key
- **WHEN** the operator revokes a key
- **THEN** later requests with it are refused

### Requirement: Key required
Apart from viewing the built-in case, the server SHALL refuse to create a case, run a trial, read trials or export the log without a valid access key.

#### Scenario: Wrong key
- **WHEN** a trial is requested with a missing or wrong key
- **THEN** the request is refused and no model call is made

### Requirement: Trials belong to a key
A key holder SHALL see only the cases they created, the built-in case, and the trials run with their key.

#### Scenario: Another holder's trial
- **WHEN** a key holder requests a trial run with a different key
- **THEN** it is not returned

### Requirement: One running trial per key
The server SHALL refuse a new trial for a key that already has one running.

#### Scenario: Double submit
- **WHEN** a key holder starts a second trial while one is running
- **THEN** it is refused and no extra model call is made

### Requirement: Secrets stay on the server
The Gemini API key and the assembled prompts MUST NOT reach the browser.

#### Scenario: Inspecting the client
- **WHEN** the browser bundle and network traffic of a full trial are inspected
- **THEN** neither the Gemini key nor any prompt text appears

#### Scenario: Missing Gemini key
- **WHEN** the server has no Gemini key
- **THEN** a trial request fails with a clear message
