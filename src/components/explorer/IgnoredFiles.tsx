
import { useMemo, useState } from "react";

import type { IgnoredProjectFile } from "../../types";
import {
  groupIgnoredFiles,
  isProtectedIgnoredFile,
} from "../../utils/ignoredFileCategorizer";

import styles from "./IgnoredFiles.module.css";

interface IgnoredFilesProps {
  files: IgnoredProjectFile[];
  includedIds: Set<string>;
  onToggle: (fileId: string, include: boolean) => void;
}

const reasonLabels: Record<string, string> = {
  directory: "Ignored directory",
  filename: "Ignored filename",
  environment: "Environment file",
  extension: "Ignored extension",
  lockfile: "Dependency lockfile",
  minified: "Minified file",
};

function IgnoredFiles({
  files,
  includedIds,
  onToggle,
}: IgnoredFilesProps) {
  const [search, setSearch] = useState("");
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    new Set()
  );

  const groups = useMemo(() => groupIgnoredFiles(files), [files]);

  const normalizedSearch = search.trim().toLowerCase();

  const filteredGroups = useMemo(() => {
    if (!normalizedSearch) return groups;

    return groups
      .map((group) => ({
        ...group,
        files: group.files.filter((file) =>
          [
            file.name,
            file.path,
            file.extension,
            file.ignoreReason,
          ]
            .join(" ")
            .toLowerCase()
            .includes(normalizedSearch)
        ),
      }))
      .filter((group) => group.files.length > 0);
  }, [groups, normalizedSearch]);

  const includedCount = useMemo(
    () =>
      files.filter(
        (file) =>
          !isProtectedIgnoredFile(file) && includedIds.has(file.id)
      ).length,
    [files, includedIds]
  );

  function toggleCategory(categoryId: string) {
    setExpandedCategories((previous) => {
      const next = new Set(previous);

      if (next.has(categoryId)) {
        next.delete(categoryId);
      } else {
        next.add(categoryId);
      }

      return next;
    });
  }

  function toggleCategoryFiles(
    groupFiles: IgnoredProjectFile[],
    include: boolean
  ) {
    for (const file of groupFiles) {
      if (isProtectedIgnoredFile(file)) continue;

      if (includedIds.has(file.id) !== include) {
        onToggle(file.id, include);
      }
    }
  }

  return (
    <details className={styles.ignored}>
      <summary className={styles.summary}>
        <span className={styles.summaryLeft}>
          <span className={styles.eyebrow}>FILE MANAGEMENT</span>
          <strong>Ignored files</strong>
        </span>

        <span className={styles.summaryRight}>
          <span>{files.length} excluded</span>
          <span className={styles.includedCount}>
            {includedCount} included
          </span>
          <span className={styles.disclosure} aria-hidden="true" />
        </span>
      </summary>

      {files.length === 0 ? (
        <p className={styles.empty}>No ignored files.</p>
      ) : (
        <div className={styles.content}>
          <p className={styles.description}>
            Files excluded by default. Inspect categories and selectively
            include files in your context.
          </p>

          <div className={styles.searchWrapper}>
            <span className={styles.searchIcon} aria-hidden="true">
              /
            </span>

            <input
              className={styles.search}
              type="search"
              placeholder="Search filename, extension or folder..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search ignored files"
            />

            {search && (
              <button
                className={styles.clearSearch}
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                Clear
              </button>
            )}
          </div>

          {filteredGroups.length === 0 ? (
            <p className={styles.emptySearch}>
              No matching ignored files.
            </p>
          ) : (
            <div className={styles.categories}>
              {filteredGroups.map((group, index) => {
                const isExpanded =
                  expandedCategories.has(group.id) ||
                  normalizedSearch.length > 0;

                const toggleableFiles = group.files.filter(
                  (file) => !isProtectedIgnoredFile(file)
                );

                const groupIncludedCount = toggleableFiles.filter((file) =>
                  includedIds.has(file.id)
                ).length;

                const allIncluded =
                  toggleableFiles.length === 0 ||
                  groupIncludedCount === toggleableFiles.length;

                return (
                  <section className={styles.category} key={group.id}>
                    <div className={styles.categoryHeader}>
                      <button
                        className={styles.categoryToggle}
                        type="button"
                        onClick={() => toggleCategory(group.id)}
                        aria-expanded={isExpanded}
                      >
                        <span className={styles.categoryIndex}>
                          {String(index + 1).padStart(2, "0")}
                        </span>

                        <span
                          className={`${styles.chevron} ${
                            isExpanded ? styles.chevronOpen : ""
                          }`}
                        />

                        <span className={styles.categoryName}>
                          <strong>{group.label}</strong>
                          <small>{group.description}</small>
                        </span>

                        <span className={styles.categoryCount}>
                          {group.files.length}
                        </span>
                      </button>

                      <div className={styles.categoryActions}>
                        <span className={styles.includedLabel}>
                          {groupIncludedCount}/{toggleableFiles.length}
                        </span>

                        <button
                          className={styles.actionButton}
                          type="button"
                          onClick={() =>
                            toggleCategoryFiles(toggleableFiles, true)
                          }
                          disabled={allIncluded}
                        >
                          Include
                        </button>

                        <button
                          className={styles.actionButton}
                          type="button"
                          onClick={() =>
                            toggleCategoryFiles(group.files, false)
                          }
                          disabled={groupIncludedCount === 0}
                        >
                          Exclude
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className={styles.fileList}>
                        {group.files.map((file) => {
                          const isProtected = isProtectedIgnoredFile(file);
                          const isIncluded =
                            !isProtected && includedIds.has(file.id);

                          return (
                            <div
                              className={`${styles.file} ${
                                isIncluded ? styles.fileIncluded : ""
                              } ${
                                isProtected ? styles.fileProtected : ""
                              }`}
                              key={file.id}
                            >
                              <div className={styles.fileMain}>
                                <label className={styles.fileLabel}>
                                  <input
                                    type="checkbox"
                                    checked={isIncluded}
                                    disabled={isProtected}
                                    onChange={(event) =>
                                      onToggle(file.id, event.target.checked)
                                    }
                                  />

                                  <span className={styles.fileName}>
                                    {file.name}
                                  </span>
                                </label>

                                <span className={styles.reason}>
                                  {reasonLabels[file.ignoreReason] ??
                                    file.ignoreReason}
                                </span>
                              </div>

                              <p className={styles.filePath}>
                                {file.path}
                              </p>

                              {isProtected && (
                                <p className={styles.protectedNote}>
                                  Permanently excluded. Dependency files
                                  provide little useful project context.
                                </p>
                              )}

                              {file.ignoreReason === "environment" && (
                                <p className={styles.environmentWarning}>
                                  <span>!</span>
                                  Environment files may contain passwords,
                                  API keys or other secrets. Only include
                                  them when safe.
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </section>
                );
              })}
            </div>
          )}
        </div>
      )}
    </details>
  );
}

export default IgnoredFiles;
