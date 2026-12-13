import { experience } from '@/data/portfolio'

const Experience = () => {
  return (
    <section id="experience" className="py-20">
      <div className="container mx-auto px-6">
        <h2 className="text-4xl font-bold text-center mb-4 text-gradient">Work Experience</h2>
        <div className="w-20 h-1 bg-blue-500 mx-auto mb-12" />
        
        <div className="max-w-4xl mx-auto space-y-12">
          {experience.map((exp, index) => (
            <div key={index} className="glass-effect rounded-xl p-8 hover:border-blue-500/50 transition-all duration-300">
              {/* Company Header */}
              <div className="mb-6">
                <h3 className="text-2xl font-bold text-white mb-2">{exp.company}</h3>
                <div className="flex flex-col sm:flex-row sm:items-center sm:gap-4 text-slate-400">
                  <span className="font-semibold text-blue-400">{exp.position}</span>
                  <span className="hidden sm:inline">•</span>
                  <span>{exp.period}</span>
                </div>
                <p className="text-slate-300 mt-3">{exp.description}</p>
              </div>
              
              {/* Key Projects */}
              <div className="mb-6">
                <h4 className="text-lg font-semibold text-blue-400 mb-3">Key Projects:</h4>
                <ul className="space-y-2">
                  {exp.projects.map((project, pIndex) => (
                    <li key={pIndex} className="flex items-start">
                      <span className="text-blue-500 mr-2 mt-1">▹</span>
                      <div>
                        <span className="font-semibold text-white">{project.name}: </span>
                        <span className="text-slate-300">{project.description}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
              
              {/* Tech Stack */}
              <div>
                <h4 className="text-lg font-semibold text-blue-400 mb-3">Tech Stack:</h4>
                <div className="flex flex-wrap gap-2">
                  {exp.techStack.map((tech, tIndex) => (
                    <span
                      key={tIndex}
                      className="px-3 py-1 bg-slate-800 text-blue-300 rounded-full text-sm border border-slate-700"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Experience