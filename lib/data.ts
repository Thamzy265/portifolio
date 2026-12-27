// The only place pages read content from. Parsing runs at build time, so a
// missing or mistyped field in data/*.json fails `next build`.
import bioJson from '@/data/bio.json';
import projectsJson from '@/data/projects.json';
import { parseBio, parseProjects, type Project } from './content';

export const bio = parseBio(bioJson);
export const projects = parseProjects(projectsJson);

export const featuredProjects: Project[] = projects.filter((p) => p.placement === 'featured');
export const moreProjects: Project[] = projects.filter((p) => p.placement === 'more');
