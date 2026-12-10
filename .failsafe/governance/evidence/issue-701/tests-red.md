# #701 red run on carried code (Phase 2, before any source change)

Host: Windows 11, Python 3.11.9, frozen qor-logic 0.176.1. Command: python -X pycache_prefix=<fresh mktemp dir> -m unittest discover -s tools/governance -p "test_*nested*.py" -v
Source under test: blobs ebfb9e2e / a242fb17 (commit deb1ac97, = 2dad165e). New test file: test_nested_manifest_identity.py.

```
test_column_configuration_does_not_merge_tags GitAccessTests.test_column_configuration_does_not_merge_tags ... ok
test_forged_blob_in_an_alternate_store_is_refused GitAccessTests.test_forged_blob_in_an_alternate_store_is_refused ... ok
test_forged_loose_blob_is_refused GitAccessTests.test_forged_loose_blob_is_refused ... ok
test_forged_non_root_tree_is_refused GitAccessTests.test_forged_non_root_tree_is_refused ... ok
test_junction_replacing_a_parent_directory_is_refused GitAccessTests.test_junction_replacing_a_parent_directory_is_refused ... ok
test_links_submodules_executables_and_missing_directories_are_refused GitAccessTests.test_links_submodules_executables_and_missing_directories_are_refused ... ok
test_lone_carriage_return_splits_lines_as_the_frozen_reader_does GitAccessTests.test_lone_carriage_return_splits_lines_as_the_frozen_reader_does ... ok
test_malformed_tree_commit_without_tree_and_short_head_are_refused GitAccessTests.test_malformed_tree_commit_without_tree_and_short_head_are_refused ... ok
test_manifest_bytes_must_be_utf8 (test_nested_manifest_git.GitAccessTests.test_manifest_bytes_must_be_utf8) ... ok
test_manifest_needs_exactly_one_version_match GitAccessTests.test_manifest_needs_exactly_one_version_match ... ok
test_paths_outside_the_allowlist_or_the_tree_are_refused GitAccessTests.test_paths_outside_the_allowlist_or_the_tree_are_refused ... ok
test_replace_refs_and_grafts_are_refused GitAccessTests.test_replace_refs_and_grafts_are_refused ... ok
test_repository_root_forms_and_git_environment GitAccessTests.test_repository_root_forms_and_git_environment ... ok
test_repository_root_must_be_a_directory GitAccessTests.test_repository_root_must_be_a_directory ... ok
test_sha256_repository_is_refused_naming_the_object_format (test_nested_manifest_git.GitAccessTests.test_sha256_repository_is_refused_naming_the_object_format) ... ok
test_shallow_clone_is_refused GitAccessTests.test_shallow_clone_is_refused ... ok
test_tag_names_are_decoded_as_strict_utf8 (test_nested_manifest_git.GitAccessTests.test_tag_names_are_decoded_as_strict_utf8) ... ok
test_uncommitted_or_staged_manifest_edit_is_refused GitAccessTests.test_uncommitted_or_staged_manifest_edit_is_refused ... ok
test_class_and_plan_sha256_come_from_the_same_bytes (test_nested_manifest_identity.DeclarationTests.test_class_and_plan_sha256_come_from_the_same_bytes) ... FAIL
  test_conflicting_change_class_declarations_are_refused_in_either_order DeclarationTests.test_conflicting_change_class_declarations_are_refused_in_either_order (first='governance') ... FAIL
  test_conflicting_change_class_declarations_are_refused_in_either_order DeclarationTests.test_conflicting_change_class_declarations_are_refused_in_either_order (first='feature') ... FAIL
  test_duplicate_or_extra_invalid_declaration_is_refused DeclarationTests.test_duplicate_or_extra_invalid_declaration_is_refused (name='duplicate') ... FAIL
  test_duplicate_or_extra_invalid_declaration_is_refused DeclarationTests.test_duplicate_or_extra_invalid_declaration_is_refused (name='invalid') ... FAIL
test_repository_root_is_required DeclarationTests.test_repository_root_is_required ... FAIL
test_configured_fsmonitor_program_is_not_run IdentityTests.test_configured_fsmonitor_program_is_not_run ... FAIL
test_crlf_image_of_an_lf_blob_is_accepted IdentityTests.test_crlf_image_of_an_lf_blob_is_accepted ... FAIL
test_crlf_working_copy_of_a_blob_holding_cr_is_refused IdentityTests.test_crlf_working_copy_of_a_blob_holding_cr_is_refused ... ok
test_dirty_manifest_under_assume_unchanged_is_refused IdentityTests.test_dirty_manifest_under_assume_unchanged_is_refused ... FAIL
test_dirty_manifest_under_skip_worktree_is_refused IdentityTests.test_dirty_manifest_under_skip_worktree_is_refused ... FAIL
test_linked_ancestor_directory_is_refused IdentityTests.test_linked_ancestor_directory_is_refused ... FAIL
test_linked_leaf_is_refused IdentityTests.test_linked_leaf_is_refused ... skipped 'file symbolic links unavailable on this host (OSError)'
  test_near_images_are_refused IdentityTests.test_near_images_are_refused (data=b'{\r\n  "name": "fixture",\n  "version": "6.0.13"\n}\n') ... FAIL
  test_repeated_json_keys_are_refused_at_any_depth ManifestVersionTests.test_repeated_json_keys_are_refused_at_any_depth (name='root') ... FAIL
  test_repeated_json_keys_are_refused_at_any_depth ManifestVersionTests.test_repeated_json_keys_are_refused_at_any_depth (name='nested') ... FAIL
  test_version_outside_the_canonical_root_is_refused ManifestVersionTests.test_version_outside_the_canonical_root_is_refused (path='json/package.json') ... FAIL
  test_version_outside_the_canonical_root_is_refused ManifestVersionTests.test_version_outside_the_canonical_root_is_refused (path='py/pyproject.toml') ... FAIL
  test_version_outside_the_canonical_root_is_refused ManifestVersionTests.test_version_outside_the_canonical_root_is_refused (path='rs/Cargo.toml') ... FAIL
  test_version_outside_the_canonical_root_is_refused ManifestVersionTests.test_version_outside_the_canonical_root_is_refused (path='bad/package.json') ... FAIL
  test_version_outside_the_canonical_root_is_refused ManifestVersionTests.test_version_outside_the_canonical_root_is_refused (path='nan/package.json') ... FAIL
  test_version_outside_the_canonical_root_is_refused ManifestVersionTests.test_version_outside_the_canonical_root_is_refused (path='list/package.json') ... FAIL
  test_version_outside_the_canonical_root_is_refused ManifestVersionTests.test_version_outside_the_canonical_root_is_refused (path='aot/pyproject.toml') ... FAIL
  test_version_outside_the_canonical_root_is_refused ManifestVersionTests.test_version_outside_the_canonical_root_is_refused (path='str/pyproject.toml') ... FAIL
  test_version_outside_the_canonical_root_is_refused ManifestVersionTests.test_version_outside_the_canonical_root_is_refused (path='aot/Cargo.toml') ... FAIL
test_governance_is_version_not_applicable VerdictTests.test_governance_is_version_not_applicable ... ok
test_missing_or_unknown_class_or_plan_is_refused_without_a_traceback VerdictTests.test_missing_or_unknown_class_or_plan_is_refused_without_a_traceback ... ok
test_no_git_process_starts_when_pinned_verification_refuses VerdictTests.test_no_git_process_starts_when_pinned_verification_refuses ... ok
test_output_binds_the_plan_head_blob_and_tags VerdictTests.test_output_binds_the_plan_head_blob_and_tags ... ok
test_parity_with_the_frozen_validator_on_a_root_pyproject VerdictTests.test_parity_with_the_frozen_validator_on_a_root_pyproject ... ok
test_pattern_call_shapes_are_pinned_exactly VerdictTests.test_pattern_call_shapes_are_pinned_exactly ... ok
test_pinned_bytes_and_version_are_required_and_a_shadow_package_is_ignored VerdictTests.test_pinned_bytes_and_version_are_required_and_a_shadow_package_is_ignored ... ok
test_release_classes_give_the_frozen_targets VerdictTests.test_release_classes_give_the_frozen_targets ... ok
test_run_leaves_the_fixture_unchanged VerdictTests.test_run_leaves_the_fixture_unchanged ... ok
test_target_not_above_the_highest_tag_is_not_ok VerdictTests.test_target_not_above_the_highest_tag_is_not_ok ... ok
test_vacuous_tag_sets_are_refused_where_the_frozen_guard_passes VerdictTests.test_vacuous_tag_sets_are_refused_where_the_frozen_guard_passes ... ok

Ran 43 tests in 37.334s

FAILED (failures=23, skipped=1)
```

Distinct failing tests: 12 (the 12 plan iteration 3 marks red), each on behaviour (exit code, fsmonitor marker, or plan open count). test_crlf_working_copy_of_a_blob_holding_cr_is_refused passes (guard, not red). test_linked_leaf_is_refused skipped: os.symlink raises OSError (WinError 1314) on this host (Q1). The 29 carried tests pass.
