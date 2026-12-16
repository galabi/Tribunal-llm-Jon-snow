# Spec Delta

## Purpose

Defines what a user sees before, during and after a trial.

## ADDED Requirements

### Requirement: Charge sheet before the run
The system SHALL show the selected case's charge sheet, open questions, evidence rules and advocates before a trial starts.

#### Scenario: Default case
- **WHEN** a visitor opens the app without a key
- **THEN** the TRB-JS-001 charge sheet and advocates are shown, and starting a trial asks for a key

### Requirement: Progress
The system SHALL show each of the seven roles as queued, running, waiting, done or failed while a trial runs.

#### Scenario: Advocates running
- **WHEN** a trial has just started
- **THEN** the advocates show as queued or running and the judges as queued

### Requirement: Verdicts first
When the rulings are ready, the system SHALL show all three together above the arguments and the charge sheet.

#### Scenario: Finished trial
- **WHEN** a finished trial is opened
- **THEN** the three rulings are the first content, each showing its judge, model, verdict and principle, with reasons, objection and doubt opening on request

#### Scenario: Judges still running
- **WHEN** only some judges have finished
- **THEN** no verdict is shown until all three have finished or failed

### Requirement: Past trials
The system SHALL let a key holder reopen their past trials.

#### Scenario: After a restart
- **WHEN** the server restarts and a key holder opens an earlier trial
- **THEN** its arguments and rulings are unchanged
