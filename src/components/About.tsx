import { aboutText, quickFacts } from '@/data/portfolio'

const About = () => {
  return (
    <section id="about" className="py-20 bg-slate-900/50">
      <div className="container mx-auto px-6">
        <h2 className="text-4xl font-bold text-center mb-4 text-gradient">About Me</h2>
        <div className="w-20 h-1 bg-blue-500 mx-auto mb-12" />
        
        <div className="grid md:grid-cols-2 gap-12 items-start">
          {/* About Text */}
          <div className="space-y-6">
            {aboutText.map((paragraph, index) => (
              <p key={index} className="text-slate-300 text-lg leading-relaxed">
                {paragraph}
              </p>
            ))}
          </div>
          
          {/* Quick Facts */}
          <div className="glass-effect rounded-xl p-8 space-y-6">
            <h3 className="text-2xl font-bold text-blue-400 mb-6">Quick Facts</h3>
            
            <div className="space-y-4">
              <div className="flex items-start">
                <span className="text-blue-400 font-semibold mr-3 min-w-[140px]">Experience:</span>
                <span className="text-slate-300">{quickFacts.experience} years</span>
              </div>
              
              <div className="flex items-start">
                <span className="text-blue-400 font-semibold mr-3 min-w-[140px]">Languages:</span>
                <span className="text-slate-300">{quickFacts.languages.join(', ')}</span>
              </div>
              
              <div className="flex items-start">
                <span className="text-blue-400 font-semibold mr-3 min-w-[140px]">Frameworks:</span>
                <span className="text-slate-300">{quickFacts.frameworks.join(', ')}</span>
              </div>
              
              <div className="flex items-start">
                <span className="text-blue-400 font-semibold mr-3 min-w-[140px]">Location:</span>
                <span className="text-slate-300">{quickFacts.location}</span>
              </div>
              
              <div className="flex items-start">
                <span className="text-blue-400 font-semibold mr-3 min-w-[140px]">Education:</span>
                <span className="text-slate-300">{quickFacts.education}</span>
              </div>
              
              <div className="flex items-start">
                <span className="text-blue-400 font-semibold mr-3 min-w-[140px]">English:</span>
                <span className="text-slate-300">{quickFacts.englishLevel}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default About