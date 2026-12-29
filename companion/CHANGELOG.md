# Changelog

All notable changes to this module are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this module uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [2.0.0]

Requires Companion 5.1 or later. Existing buttons keep working.

### Added

- Hostnames can be used as the manual address.

### Changed

- Moved to the current Companion module API.
- The manual address is left empty to find the tally automatically, instead of 0.0.0.0.
- A warning is logged for actions that are not available in cloud mode.

### Fixed

- The tally mode settings are sent again when the tally was not reachable at first.
- Changing the settings no longer leaves an earlier search or a second cloud connection running.
- Preset names show the tally number right after it is changed.

## [1.0.5]

- Last release for Companion 2.
