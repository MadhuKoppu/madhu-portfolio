"use client";

import { useState } from "react";
import { ProjectCard } from "@/components/project-card";
import type { GitHubRepository } from "@/lib/github";

type ProjectItem = {
  repository: GitHubRepository;
  languages: Record<string, number>;
  activity: number[];
};

export function ProjectBrowser({ projects }: { projects: ProjectItem[] }) {
  const [query, setQuery] = useState("");
  const [language, setLanguage] = useState("all");
  const [topic, setTopic] = useState("all");
  const [sort, setSort] = useState("recent");
  const languages = [
    ...new Set(projects.map(({ repository }) => repository.language).filter(Boolean)),
  ].sort();
  const topics = [
    ...new Set(projects.flatMap(({ repository }) => repository.topics)),
  ].sort();

  const filtered = (() => {
    const needle = query.trim().toLowerCase();
    return projects
      .filter(({ repository }) => {
        const matchesQuery =
          !needle ||
          [repository.name, repository.description ?? "", ...repository.topics]
            .join(" ")
            .toLowerCase()
            .includes(needle);
        const matchesLanguage = language === "all" || repository.language === language;
        const matchesTopic = topic === "all" || repository.topics.includes(topic);
        return matchesQuery && matchesLanguage && matchesTopic;
      })
      .sort((left, right) =>
        sort === "stars"
          ? right.repository.stargazers_count - left.repository.stargazers_count
          : new Date(
              right.repository.pushed_at ?? right.repository.updated_at,
            ).getTime() -
            new Date(left.repository.pushed_at ?? left.repository.updated_at).getTime(),
      );
  })();

  return (
    <>
      <div aria-label="Filter projects" className="project-filters">
        <label className="sr-only" htmlFor="project-search">
          Search projects
        </label>
        <input
          className="field filter-search"
          id="project-search"
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search projects..."
          type="search"
          value={query}
        />
        <label className="sr-only" htmlFor="project-language">
          Filter by language
        </label>
        <select
          className="select-field filter-select"
          id="project-language"
          onChange={(event) => setLanguage(event.target.value)}
          value={language}
        >
          <option value="all">All languages</option>
          {languages.map((value) => (
            <option key={value} value={value ?? ""}>
              {value}
            </option>
          ))}
        </select>
        <label className="sr-only" htmlFor="project-topic">
          Filter by topic
        </label>
        <select
          className="select-field filter-select"
          id="project-topic"
          onChange={(event) => setTopic(event.target.value)}
          value={topic}
        >
          <option value="all">All topics</option>
          {topics.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
        <label className="sr-only" htmlFor="project-sort">
          Sort projects
        </label>
        <select
          className="select-field filter-select"
          id="project-sort"
          onChange={(event) => setSort(event.target.value)}
          value={sort}
        >
          <option value="recent">Recently updated</option>
          <option value="stars">Most stars</option>
        </select>
      </div>
      {filtered.length ? (
        <div className="project-grid">
          {filtered.map((project) => (
            <ProjectCard
              activity={project.activity}
              headingLevel="h2"
              key={project.repository.name}
              languages={project.languages}
              repository={project.repository}
            />
          ))}
        </div>
      ) : (
        <p className="empty-state">No projects match these filters.</p>
      )}
    </>
  );
}
