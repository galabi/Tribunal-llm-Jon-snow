# Spec Delta

## Purpose

Defines how a trial is run: isolated advocate and judge calls, what counts as a valid output, and what happens when a call fails.

## ADDED Requirements

### Requirement: Two-stage deliberation
The system SHALL run the four advocates first and start the judges only after all four arguments are valid.

#### Scenario: Trial without retries
- **WHEN** a trial completes and no call was retried
- **THEN** exactly seven model calls were made, four advocate calls before three judge calls

### Requirement: Advocate isolation
Each advocate call SHALL receive only the charge sheet, the evidence rules, its own profile and the output format.

#### Scenario: Assembled advocate prompt
- **WHEN** an advocate prompt is assembled
- **THEN** it contains no other advocate's profile or output

### Requirement: Judge isolation
Each judge call SHALL receive only the charge sheet, the evidence rules, all four arguments, its own profile and the verdict format.

#### Scenario: Assembled judge prompt
- **WHEN** a judge prompt is assembled
- **THEN** it contains no other judge's ruling or profile

### Requirement: Valid advocate output
An argument SHALL contain a position, exactly three points, the strongest point against with an answer, a doubt, and a closing of 120 words or fewer.

#### Scenario: Closing too long
- **WHEN** a model returns a closing of 121 words
- **THEN** the output is treated as malformed

### Requirement: Valid judge output
A ruling SHALL contain a verdict of `JUSTIFIED` or `NOT JUSTIFIED`, a main principle, at least two reasons, the strongest objection with an answer, and a doubt.

#### Scenario: Other verdict text
- **WHEN** a model returns the verdict `PARTLY JUSTIFIED`
- **THEN** the output is treated as malformed and no verdict is recorded

### Requirement: Limited retries
The system SHALL limit the attempts per role and the model calls per trial through server settings, with defaults of 3 and 14.

#### Scenario: Rate limit
- **WHEN** Gemini answers with a rate-limit error and attempts remain
- **THEN** the system waits before retrying and the trial shows that it is waiting

#### Scenario: Daily quota used up
- **WHEN** Gemini reports a retry delay longer than two minutes
- **THEN** the role is marked failed without further attempts and the reason says the quota is used up

#### Scenario: Request refused
- **WHEN** Gemini refuses the request itself, such as for an invalid key or unknown model
- **THEN** the role is marked failed without further attempts

#### Scenario: Cap reached
- **WHEN** a further call would exceed the trial's cap
- **THEN** no call is made and the unfinished role is marked failed

### Requirement: Limited output per call
Every model call SHALL set a maximum output length taken from a server setting.

#### Scenario: Call to the model
- **WHEN** any advocate or judge call is made
- **THEN** the request carries the configured maximum output length

### Requirement: Visible failure
A role whose attempts are exhausted SHALL be marked failed and MUST NOT be presented as an argument or a verdict.

#### Scenario: Advocate fails
- **WHEN** one advocate fails
- **THEN** no judge is called, the trial is marked failed and the valid arguments remain readable

#### Scenario: Judge fails
- **WHEN** one judge fails
- **THEN** the other rulings are shown and the failed judge's place shows a failure with its reason

#### Scenario: Server restarts mid-trial
- **WHEN** the server restarts while a trial is running
- **THEN** that trial is shown as failed and no call is resumed

### Requirement: Separate verdicts
The system MUST NOT combine rulings into a majority, score or overall verdict.

#### Scenario: Split bench
- **WHEN** the judges disagree
- **THEN** each ruling is shown on its own and no overall result appears
