import { projects, profile } from '../data';
import Reveal from './Reveal';
import { ExternalLinkIcon, GithubIcon } from '../icons';
import { TbTrain, TbMotorbike, TbCube, TbGauge, TbBrowser } from 'react-icons/tb';
import { LuDownload, LuHeartPulse } from 'react-icons/lu';
import { useEffect, useState } from 'react';

const PROJECT_ICONS = {
  browser: TbBrowser,
  train: TbTrain,
  mobility: TbMotorbike,
  cube: TbCube,
  traffic: TbGauge,
  insurance: LuHeartPulse,
};

const loadLatestRelease = async browserProject => {
  try {
    const response = await fetch(browserProject.releaseApi, {
      cache: 'no-store',
      headers: { Accept: 'application/vnd.github+json' },
    });
    if (!response.ok) throw new Error(`GitHub release request failed (${response.status})`);

    const latestRelease = await response.json();
    const installer = latestRelease.assets?.find(asset =>
      /^NaveraSetup-.*-x64\.exe$/i.test(asset.name || '')
    );
    if (!installer?.browser_download_url) {
      throw new Error('Latest GitHub release does not contain a Navera installer');
    }

    return {
      downloadUrl: installer.browser_download_url,
      version: latestRelease.tag_name?.replace(/^v/i, '') || '',
    };
  } catch (error) {
    console.error(error);
  }

  try {
    const response = await fetch(browserProject.releaseManifest, { cache: 'no-store' });
    if (!response.ok) throw new Error(`Release manifest request failed (${response.status})`);

    const manifest = await response.json();
    return {
      downloadUrl: manifest.download_url || '',
      version: manifest.version || '',
    };
  } catch (fallbackError) {
    console.error(fallbackError);
    return null;
  }
};

export default function Projects() {
  const [release, setRelease] = useState({ downloadUrl: '', version: '' });
  const [isCheckingRelease, setIsCheckingRelease] = useState(false);

  useEffect(() => {
    const browserProject = projects.find(project => project.releaseManifest);
    if (!browserProject) return;

    let isCurrent = true;
    loadLatestRelease(browserProject).then(latestRelease => {
      if (latestRelease && isCurrent) setRelease(latestRelease);
    });

    return () => {
      isCurrent = false;
    };
  }, []);

  const downloadLatestRelease = async () => {
    const browserProject = projects.find(project => project.releaseManifest);
    if (!browserProject) return;

    setIsCheckingRelease(true);
    const latestRelease = await loadLatestRelease(browserProject);
    setIsCheckingRelease(false);

    if (latestRelease?.downloadUrl) {
      setRelease(latestRelease);
      window.location.assign(latestRelease.downloadUrl);
    } else if (release.downloadUrl) {
      window.location.assign(release.downloadUrl);
    }
  };

  return (
    <section id="projects" className="py-14 md:py-16">
      <div className="max-w-5xl mx-auto px-6">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4 mb-12">
            <div>
              <p className="font-mono text-xs font-semibold tracking-[0.15em] uppercase text-zinc-400 dark:text-zinc-500 mb-3 flex items-center gap-2">
                {/* <span className="inline-block w-6 h-px bg-zinc-300 dark:bg-zinc-600" /> */}
                My Work
              </p>
              <h2 className="font-serif text-4xl md:text-5xl font-semibold text-zinc-900 dark:text-zinc-100 leading-[1.15]">
                Featured Projects
              </h2>
            </div>
            <a href={profile.github} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-zinc-200 dark:border-zinc-700 text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:border-zinc-400 dark:hover:border-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-all duration-200 shrink-0">
              <GithubIcon size={14} /> View All on GitHub
            </a>
          </div>
        </Reveal>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {projects.map((project, i) => {
            const ProjectIcon = PROJECT_ICONS[project.iconKey] || TbCube;
            const CardWrapper = project.downloadCta ? 'div' : 'a';
            const demoUrl = project.releaseManifest ? release.downloadUrl : project.demo;
            const cardLinkProps = project.downloadCta
              ? {}
              : {
                  href: demoUrl !== '#' ? demoUrl : project.repo,
                  target: '_blank',
                  rel: 'noopener noreferrer',
                };
            return (
              <Reveal key={i} delay={(i % 3) * 100}>
                <CardWrapper
                  {...cardLinkProps}
                  className="group flex flex-col rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white/70 dark:bg-zinc-900/70 backdrop-blur-sm overflow-hidden hover:border-zinc-300 dark:hover:border-zinc-700 hover:shadow-lg hover:-translate-y-1.5 transition-all duration-300 h-full"
                >
                  <div className={`relative flex items-center justify-center h-36 bg-gradient-to-br ${project.gradient} overflow-hidden`}>
                    {project.image ? (
                      <img
                        src={project.image}
                        alt={project.title}
                        className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                      />
                    ) : (
                      <ProjectIcon className="w-16 h-16 text-white/90 drop-shadow-md group-hover:scale-110 transition-transform duration-300" />
                    )}
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-3 transition-opacity duration-300">
                      <span
                        onClick={e => { e.preventDefault(); e.stopPropagation(); window.open(demoUrl, '_blank', 'noopener,noreferrer'); }}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 text-white text-xs font-semibold hover:bg-white/30 transition-colors cursor-pointer">
                        <ExternalLinkIcon size={11} /> {project.demoLabel || 'Live Demo'}
                      </span>
                      {!project.hideRepo && (
                        <span
                          onClick={e => { e.preventDefault(); e.stopPropagation(); window.open(project.repo, '_blank', 'noopener,noreferrer'); }}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 text-white text-xs font-semibold hover:bg-white/30 transition-colors cursor-pointer">
                          <GithubIcon size={11} /> Code
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col flex-1 p-5">
                    <h3 className="font-semibold text-zinc-900 dark:text-zinc-100 text-[0.95rem] mb-2">{project.title}</h3>
                    <p className="font-serif-text text-zinc-500 dark:text-zinc-400 text-[0.85rem] leading-relaxed flex-1 mb-4">
                      {project.desc}
                    </p>
                    <div className="flex items-center justify-between gap-2 mt-auto">
                      <div className="flex flex-wrap gap-1">
                        {project.tags.slice(0, 3).map(tag => (
                          <span key={tag}
                            className="px-2 py-0.5 rounded-full font-mono text-[10px] font-semibold bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700">
                            {tag}
                          </span>
                        ))}
                      </div>
                      {!project.downloadCta && (
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span
                            onClick={e => { e.preventDefault(); e.stopPropagation(); window.open(demoUrl, '_blank', 'noopener,noreferrer'); }}
                            className="w-7 h-7 rounded-full border border-zinc-200 dark:border-zinc-700 flex items-center justify-center text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:border-zinc-400 dark:hover:border-zinc-500 transition-all cursor-pointer">
                            <ExternalLinkIcon size={12} />
                          </span>
                          {!project.hideRepo && (
                            <span
                              onClick={e => { e.preventDefault(); e.stopPropagation(); window.open(project.repo, '_blank', 'noopener,noreferrer'); }}
                              className="w-7 h-7 rounded-full border border-zinc-200 dark:border-zinc-700 flex items-center justify-center text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:border-zinc-400 dark:hover:border-zinc-500 transition-all cursor-pointer">
                              <GithubIcon size={12} />
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    {project.downloadCta && (
                      <button
                        type="button"
                        disabled={!demoUrl || demoUrl === '#' || isCheckingRelease}
                        onClick={downloadLatestRelease}
                        className="mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white">
                        <LuDownload size={16} />
                        {isCheckingRelease ? 'Checking latest release...' : project.downloadCta}
                        {release.version && <span className="opacity-70">v{release.version}</span>}
                      </button>
                    )}
                  </div>
                </CardWrapper>
              </Reveal>
          );
        })}
        </div>
      </div>
    </section>
  );
}
