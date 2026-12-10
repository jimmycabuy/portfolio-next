import styles from './ProjectCover.module.css';
import type { Project } from '@/types/project.types';
import { Media } from '@/components/ui/Media/Media';

type ProjectCoverProps = {
  project: Project;
  priority?: boolean;
  className?: string;
};

export function ProjectCover({ project, priority = false, className }: ProjectCoverProps) {
  if (!project.cover) return null;

  return (
    <div className={className ? `${styles.projectCover} ${className}` : styles.projectCover}>
      <Media
        image={project.cover}
        alt={project.cover.alt}
        sizes={priority ? '(max-width: 700px) 90vw, 75vw' : '(max-width: 700px) 90vw, 34vw'}
        priority={priority}
      />
      {project.coverTags && (
        <ul className={styles.coverTags} aria-label="Project tags">
          {project.coverTags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
