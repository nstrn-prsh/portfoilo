import { featuredProjects, standardProjects } from '@/data/portfolio'

const Projects = () => {
  return (
    <section id="projects" className="py-20 bg-slate-900/50">
      <div className="container mx-auto px-6">
        <h2 className="text-4xl font-bold text-center mb-4 text-gradient">Featured Projects</h2>
        <div className="w-20 h-1 bg-blue-500 mx-auto mb-12" />
        
        {/* Featured Projects */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          {featuredProjects.map((project, index) => (
            <div
              key={index}
              className="glass-effect rounded-xl overflow-hidden hover:border-blue-500/50 transition-all duration-300 hover:scale-105 group"
            >
              {/* Project Header */}
              <div className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <svg
                    className="w-5 h-5 text-blue-400"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M7 3a1 1 0 000 2h6a1 1 0 100-2H7zM4 7a1 1 0 011-1h10a1 1 0 110 2H5a1 1 0 01-1-1zM2 11a2 2 0 012-2h12a2 2 0 012 2v4a2 2 0 01-2 2H4a2 2 0 01-2-2v-4z" />
                  </svg>
                  <h3 className="text-xl font-bold text-white group-hover:text-blue-400 transition-colors">
                    {project.title}
                  </h3>
                </div>
                
                <p className="text-slate-300 mb-4 leading-relaxed">
                  {project.description}
                </p>
                
                {/* Highlights */}
                <div className="mb-4">
                  <div className="flex flex-wrap gap-2">
                    {project.highlights.map((highlight, hIndex) => (
                      <span
                        key={hIndex}
                        className="px-2 py-1 bg-blue-900/30 text-blue-300 rounded text-xs border border-blue-800/50"
                      >
                        {highlight}
                      </span>
                    ))}
                  </div>
                </div>
                
                {/* Technologies */}
                <div className="flex flex-wrap gap-2">
                  {project.technologies.map((tech, tIndex) => (
                    <span
                      key={tIndex}
                      className="px-2 py-1 bg-slate-800 text-slate-300 rounded text-xs border border-slate-700"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {/* Standard Projects */}
        <h3 className="text-2xl font-bold text-center mb-8 text-slate-300">Other Notable Projects</h3>
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {standardProjects.map((project, index) => (
            <div
              key={index}
              className="glass-effect rounded-xl p-6 hover:border-blue-500/50 transition-all duration-300"
            >
              <h4 className="text-lg font-bold text-white mb-3">{project.title}</h4>
              <p className="text-slate-300 mb-4">{project.description}</p>
              
              {/* Highlights */}
              <div className="mb-3">
                <div className="flex flex-wrap gap-2">
                  {project.highlights.map((highlight, hIndex) => (
                    <span
                      key={hIndex}
                      className="px-2 py-1 bg-blue-900/30 text-blue-300 rounded text-xs border border-blue-800/50"
                    >
                      {highlight}
                    </span>
                  ))}
                </div>
              </div>
              
              {/* Technologies */}
              <div className="flex flex-wrap gap-2">
                {project.technologies.map((tech, tIndex) => (
                  <span
                    key={tIndex}
                    className="px-2 py-1 bg-slate-800 text-slate-300 rounded text-xs border border-slate-700"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Projects