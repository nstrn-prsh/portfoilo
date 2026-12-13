import { skillCategories, languages } from '@/data/portfolio'

const Skills = () => {
  return (
    <section id="skills" className="py-20">
      <div className="container mx-auto px-6">
        <h2 className="text-4xl font-bold text-center mb-4 text-gradient">Skills & Technologies</h2>
        <div className="w-20 h-1 bg-blue-500 mx-auto mb-12" />
        
        {/* Skill Categories */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {skillCategories.map((category, index) => (
            <div
              key={index}
              className="glass-effect rounded-xl p-6 hover:border-blue-500/50 transition-all duration-300"
            >
              <h3 className="text-lg font-bold text-blue-400 mb-4">{category.category}</h3>
              <div className="flex flex-wrap gap-2">
                {category.skills.map((skill, sIndex) => (
                  <span
                    key={sIndex}
                    className="px-3 py-1 bg-slate-800 text-slate-300 rounded-full text-sm border border-slate-700 hover:border-blue-500 hover:text-blue-400 transition-all cursor-default"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
        
        {/* Languages */}
        <div className="max-w-2xl mx-auto">
          <h3 className="text-2xl font-bold text-center mb-8 text-white">Languages</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {languages.map((language, index) => (
              <div
                key={index}
                className="glass-effect rounded-lg p-4 text-center hover:border-blue-500/50 transition-all duration-300"
              >
                <h4 className="font-semibold text-white mb-2">{language.name}</h4>
                <p className="text-sm text-blue-400">{language.level}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default Skills