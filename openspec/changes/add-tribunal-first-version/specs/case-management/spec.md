# Spec Delta

## Purpose

Defines the cases a trial can be run on: the built-in Jon Snow case and cases entered by a user.

## ADDED Requirements

### Requirement: Built-in default case
The system SHALL provide TRB-JS-001 with the charge sheet, evidence rules and four advocate profiles of the case pack, preselected and not editable.

#### Scenario: First start
- **WHEN** the app starts with an empty database
- **THEN** TRB-JS-001 is listed and preselected with advocates Jon Snow and Tyrion Lannister for the defense and Daenerys Targaryen and Grey Worm for the prosecution

### Requirement: User can enter another case
The system SHALL let a key holder create a case by filling in a form: title, source material, defendant, subject of the act, exact question, agreed facts, open questions and four advocate profiles.

#### Scenario: Complete case
- **WHEN** a key holder saves a case with all required fields
- **THEN** the case is stored and can be selected for a trial

#### Scenario: Missing fields
- **WHEN** a required field is empty
- **THEN** the case is not saved and the form names the missing field

### Requirement: Two advocates per side
Every case SHALL have exactly four advocates, two for the defense and two for the prosecution.

#### Scenario: Unbalanced sides
- **WHEN** a submitted case does not have two advocates on each side
- **THEN** the server rejects it

### Requirement: Fixed judges and verdicts
Every case SHALL be heard by the three built-in judges (Kant, Mill and Arendt profiles), and each verdict SHALL be `JUSTIFIED` or `NOT JUSTIFIED`.

#### Scenario: User-entered case
- **WHEN** a trial runs on a user-entered case
- **THEN** the judges' instructions refer to that case's people and facts, with no mention of Jon Snow or Daenerys
