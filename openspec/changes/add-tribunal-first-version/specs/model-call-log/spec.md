# Spec Delta

## Purpose

Keeps a record of every model call so runs, costs and failures can be checked afterwards.

## ADDED Requirements

### Requirement: Every attempt is logged
The system SHALL store, for each attempt: trial, role, attempt number, model, prompt version, outcome, verdict if any, input and output tokens, estimated cost, start time and duration.

#### Scenario: Retried call
- **WHEN** a role succeeds on its second attempt
- **THEN** the log holds two rows, one failed and one succeeded

### Requirement: Log holds no secrets
The log MUST NOT contain the Gemini key, access keys or request headers.

#### Scenario: Provider error
- **WHEN** a provider error message is logged
- **THEN** it contains none of those secrets

### Requirement: Log export
The system SHALL export the log as a file with one JSON record per line: a key holder gets their own trials, and the operator can export everything from the server.

#### Scenario: Download
- **WHEN** a key holder exports the log after a trial
- **THEN** the file contains one line for each attempt of their trials
