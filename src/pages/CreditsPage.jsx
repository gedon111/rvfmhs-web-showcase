import { useState } from 'react'
import { motion } from 'framer-motion'
import { Github, Mail, Star, ArrowLeft, Heart, ShieldCheck, Terminal, FileCode } from 'lucide-react'
import { Link } from 'react-router-dom'
import PageWrapper from '../components/PageWrapper'
import Footer from '../components/Footer'

export default function CreditsPage() {
  const [activeCodeTab, setActiveCodeTab] = useState('parser')

  const codeSnippets = {
    parser: {
      filename: 'import_local_data.py',
      language: 'Python',
      title: 'Roster Parser',
      description: 'Reads Grade 7-10 Excel rosters, cleans student names, and assigns advisers automatically.',
      code: (
        <span>
          <span className="text-amber-400">def</span> <span className="text-sky-300">parse_grade8_xlsx</span>():<br/>
          &nbsp;&nbsp;&nbsp;&nbsp;excel_path = os.path.join(DATA_IMPORTS_DIR, <span className="text-emerald-400">"Grade 8 List.xlsx"</span>)<br/>
          &nbsp;&nbsp;&nbsp;&nbsp;adviser_mapping = &#123;<br/>
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span className="text-emerald-400">"VOLTA"</span>: (<span className="text-emerald-400">"STE-Volta"</span>, <span className="text-emerald-400">"KATRINA G. DAVID"</span>),<br/>
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span className="text-emerald-400">"VIRCHOW"</span>: (<span className="text-emerald-400">"STE-Virchow"</span>, <span className="text-emerald-400">"JESICA G. CALAPIS"</span>),<br/>
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span className="text-emerald-400">"VIGILANCE"</span>: (<span className="text-emerald-400">"Vigilance"</span>, <span className="text-emerald-400">"ALEAH G. SABADO"</span>),<br/>
          &nbsp;&nbsp;&nbsp;&nbsp;&#125;<br/>
          &nbsp;&nbsp;&nbsp;&nbsp;excel_file = pd.ExcelFile(excel_path)<br/>
          &nbsp;&nbsp;&nbsp;&nbsp;<span className="text-amber-400">for</span> sheet <span className="text-amber-400">in</span> excel_file.sheet_names:<br/>
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;df = pd.read_excel(excel_path, sheet_name=sheet)<br/>
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;sheet_upper = sheet.strip().upper()<br/>
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;section_name, adviser_name = adviser_mapping.get(sheet_upper, (sheet.title(), <span className="text-emerald-400">"Unknown"</span>))<br/>
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;slug_id = <span className="text-emerald-400">f"g8-&#123;section_name.lower().replace(' ', '-')&#125;"</span>
        </span>
      )
    },
    database: {
      filename: 'database.py',
      language: 'Python',
      title: 'SQLite WAL Concurrency',
      description: 'Enables WAL mode so multiple users can search for their sections at the same time without database locks.',
      code: (
        <span>
          <span className="text-pink-400">@event.listens_for</span>(Engine, <span className="text-emerald-400">"connect"</span>)<br/>
          <span className="text-amber-400">def</span> <span className="text-sky-300">set_sqlite_pragma</span>(dbapi_connection, connection_record):<br/>
          &nbsp;&nbsp;&nbsp;&nbsp;<span className="text-amber-400">import</span> sqlite3<br/>
          &nbsp;&nbsp;&nbsp;&nbsp;<span className="text-amber-400">if</span> isinstance(dbapi_connection, sqlite3.Connection):<br/>
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;cursor = dbapi_connection.cursor()<br/>
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span className="text-slate-400"># Enable Write-Ahead Logging</span><br/>
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;cursor.execute(<span className="text-emerald-400">"PRAGMA journal_mode=WAL"</span>)<br/>
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span className="text-slate-400"># Optimize disk write synchronization</span><br/>
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;cursor.execute(<span className="text-emerald-400">"PRAGMA synchronous=NORMAL"</span>)<br/>
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;cursor.close()
        </span>
      )
    },
    cache: {
      filename: 'main.py',
      language: 'Python',
      title: 'Student Search Cache',
      description: 'Stores search queries in memory. Returns results in 0.1ms to save CPU and RAM.',
      code: (
        <span>
          <span className="text-slate-400"># Local cache dictionary</span><br/>
          _student_search_cache = &#123;&#125;<br/>
          <br/>
          <span className="text-pink-400">@app.get</span>(<span className="text-emerald-400">"/api/students/search"</span>)<br/>
          <span className="text-amber-400">def</span> <span className="text-sky-300">search_students</span>(query: str = <span className="text-emerald-400">""</span>, grade_level: str = <span className="text-emerald-400">""</span>):<br/>
          &nbsp;&nbsp;&nbsp;&nbsp;cache_key = (query.strip().lower(), grade_level.strip().lower())<br/>
          &nbsp;&nbsp;&nbsp;&nbsp;<span className="text-amber-400">if</span> cache_key <span className="text-amber-400">in</span> _student_search_cache:<br/>
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span className="text-amber-400">return</span> _student_search_cache[cache_key] <span className="text-slate-400"># Instant return</span><br/>
          <br/>
          &nbsp;&nbsp;&nbsp;&nbsp;db_results = q.filter(Student.name.ilike(<span className="text-emerald-400">f"&#123;clean_query&#125;%"</span>)).all()<br/>
          &nbsp;&nbsp;&nbsp;&nbsp;serialized = [serialize(s) <span className="text-amber-400">for</span> s <span className="text-amber-400">in</span> db_results]<br/>
          &nbsp;&nbsp;&nbsp;&nbsp;_student_search_cache[cache_key] = serialized<br/>
          &nbsp;&nbsp;&nbsp;&nbsp;<span className="text-amber-400">return</span> serialized
        </span>
      )
    },
    builder: {
      filename: 'StudentLeadersPage.jsx',
      language: 'React / JS',
      title: 'Layout Compiler',
      description: 'Compiles customizable admin page designs into responsive frontend views.',
      code: (
        <span>
          <span className="text-slate-400">// Render custom page layout blocks</span><br/>
          layout.map((block) =&gt; &#123;<br/>
          &nbsp;&nbsp;<span className="text-amber-400">if</span> (block.type === <span className="text-emerald-400">'hero'</span>) &#123;<br/>
          &nbsp;&nbsp;&nbsp;&nbsp;<span className="text-amber-400">return</span> (<br/>
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&lt;<span className="text-sky-300">section</span> key=&#123;block.id&#125;&gt;<br/>
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&lt;<span className="text-sky-300">h1</span>&gt;&#123;block.title&#125;&lt;/<span className="text-sky-300">h1</span>&gt;<br/>
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&lt;<span className="text-sky-300">p</span>&gt;&#123;block.subtitle&#125;&lt;/<span className="text-sky-300">p</span>&gt;<br/>
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&lt;/<span className="text-sky-300">section</span>&gt;<br/>
          &nbsp;&nbsp;&nbsp;&nbsp;)<br/>
          &nbsp;&nbsp;&#125;<br/>
          &#125;)
        </span>
      )
    }
  }

  const activeSnippet = codeSnippets[activeCodeTab]

  return (
    <PageWrapper>
      {/* Hide scrollbars inline css */}
      <style dangerouslySetInnerHTML={{__html: `
        .no-scrollbar::-webkit-scrollbar {
          display: none !important;
        }
        .no-scrollbar {
          -ms-overflow-style: none !important;
          scrollbar-width: none !important;
        }
      `}} />

      <div className="min-h-screen bg-dark flex flex-col justify-between pt-[84px] text-white">
        
        {/* Background Glows */}
        <div className="absolute top-0 left-0 w-full h-[500px] bg-[radial-gradient(circle_at_top,_rgba(26,107,60,0.15),_transparent_70%)] pointer-events-none z-0" />
        <div className="absolute bottom-40 right-0 w-80 h-80 bg-[radial-gradient(circle_at_center,_rgba(212,168,39,0.05),_transparent_60%)] pointer-events-none z-0" />

        <div className="w-full max-w-6xl mx-auto px-6 py-12 relative z-10 space-y-16 flex-1">
          
          {/* Header */}
          <div className="space-y-4">
            <Link 
              to="/home" 
              className="inline-flex items-center gap-2 text-xs font-body text-slate-300 hover:text-accent transition-colors duration-200"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
            </Link>
            <div className="border-b border-primary/20 pb-5">
              <h1 className="font-display text-3xl sm:text-4xl md:text-5xl uppercase tracking-widest text-white">
                Developer Credits
              </h1>
              <p className="font-body text-sm text-slate-200 mt-2">
                Tech stack documentation, engineering architecture, and developers of the RVFMHS web portal.
              </p>
            </div>
          </div>

          {/* Profile & Code Console */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            
            {/* Left Card: Profile */}
            <div className="lg:col-span-5 bg-gradient-to-b from-primary/10 to-primary-dk/5 border border-primary/20 rounded-3xl p-5 sm:p-6 md:p-8 flex flex-col items-center justify-between text-center relative overflow-hidden shadow-2xl">
              <div className="absolute top-0 right-0 bg-accent/25 border-b border-l border-accent/25 text-accent font-display text-[9px] uppercase font-bold tracking-widest px-3.5 py-1.5 rounded-bl-xl flex items-center gap-1">
                <Star className="h-3 w-3 fill-current text-accent" /> Creator
              </div>

              <div className="space-y-6 my-auto">
                <div className="relative h-24 w-24 sm:h-28 sm:w-28 mx-auto rounded-full bg-dark border-2 border-accent/40 flex items-center justify-center shadow-lg group">
                  <div className="absolute inset-0.5 rounded-full bg-gradient-to-tr from-primary via-primary-dk to-accent opacity-20 group-hover:rotate-180 transition-transform duration-700" />
                  <span className="font-display font-bold text-2xl sm:text-3xl tracking-wider text-accent relative z-10">
                    CG
                  </span>
                  <div className="absolute -inset-1 rounded-full border border-accent/10 animate-pulse" />
                </div>

                <div className="space-y-2">
                  <h2 className="font-display text-xl sm:text-2xl font-bold uppercase tracking-wider text-white">
                    Charles Gideon
                  </h2>
                  <p className="font-body text-xs text-accent uppercase tracking-widest font-semibold">
                    Lead Developer & Full Stack Engineer
                  </p>
                </div>

                <p className="font-body text-sm text-slate-200 leading-relaxed max-w-sm mx-auto">
                  I build clean backend databases and responsive websites for our school.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row justify-center gap-3 mt-8 w-full">
                <a 
                  href="mailto:charlesgideon319@gmail.com" 
                  className="flex items-center justify-center gap-2 px-4 py-2 bg-dark/60 hover:bg-dark border border-primary/20 hover:border-accent/40 text-xs font-body text-slate-200 hover:text-white rounded-xl transition-all duration-200 cursor-pointer shadow-md"
                >
                  <Mail className="h-4 w-4 text-accent" />
                  <span>Email Developer</span>
                </a>
                <a 
                  href="https://github.com/gedon111" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="flex items-center justify-center gap-2 px-4 py-2 bg-dark/60 hover:bg-dark border border-primary/20 hover:border-accent/40 text-xs font-body text-slate-200 hover:text-white rounded-xl transition-all duration-200 cursor-pointer shadow-md"
                >
                  <Github className="h-4 w-4 text-accent" />
                  <span>GitHub Profile</span>
                </a>
              </div>
            </div>

            {/* Right Card: Code Console */}
            <div className="lg:col-span-7 bg-dark/70 border border-primary/10 rounded-3xl p-5 sm:p-6 md:p-8 flex flex-col shadow-2xl relative overflow-hidden backdrop-blur-sm">
              <div className="space-y-6 flex-1 flex flex-col justify-between">
                
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-primary-dk/20 pb-4 gap-4">
                  <div className="flex items-center gap-2.5">
                    <div className="flex gap-1.5 flex-shrink-0">
                      <span className="w-3 h-3 rounded-full bg-red-500/80" />
                      <span className="w-3 h-3 rounded-full bg-yellow-500/80" />
                      <span className="w-3 h-3 rounded-full bg-green-500/80" />
                    </div>
                    <span className="text-xs font-mono text-slate-300 flex items-center gap-1.5 ml-2">
                      <Terminal className="h-3.5 w-3.5 text-accent" /> {activeSnippet.filename}
                    </span>
                  </div>
                  
                  <div className="flex gap-1.5 overflow-x-auto max-w-full pb-1 sm:pb-0 no-scrollbar">
                    {Object.keys(codeSnippets).map((key) => (
                      <button
                        key={key}
                        onClick={() => setActiveCodeTab(key)}
                        className={`px-3 py-1 text-[11px] font-mono rounded-lg border transition-all duration-200 cursor-pointer whitespace-nowrap ${
                          activeCodeTab === key
                            ? 'bg-accent/15 border-accent/40 text-accent font-semibold'
                            : 'bg-dark/40 border-primary/5 hover:border-primary/20 text-slate-200 hover:text-white'
                        }`}
                      >
                        {codeSnippets[key].filename}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="py-2 space-y-4 flex-1">
                  <div>
                    <h3 className="font-display text-sm text-accent uppercase tracking-wider font-semibold">
                      {activeSnippet.title}
                    </h3>
                    <p className="font-body text-xs text-slate-200 leading-relaxed mt-1">
                      {activeSnippet.description}
                    </p>
                  </div>

                  <div className="bg-[#050C07] border border-primary-dk/30 rounded-2xl p-3 sm:p-4 overflow-x-auto max-h-[260px] overflow-y-auto text-[10px] sm:text-xs font-mono text-slate-100 leading-relaxed shadow-inner no-scrollbar">
                    <pre className="text-left whitespace-pre">
                      {activeSnippet.code}
                    </pre>
                  </div>
                </div>

                <div className="border-t border-primary/10 pt-4 flex items-center justify-between text-[11px] text-slate-300 font-body">
                  <span className="flex items-center gap-1">
                    <FileCode className="h-3.5 w-3.5 text-accent" /> Language: {activeSnippet.language}
                  </span>
                  <span className="flex items-center gap-1 text-accent/80">
                    Developed with <Heart className="h-3 w-3 fill-accent text-accent animate-beat" /> for RVFMHS
                  </span>
                </div>

              </div>
            </div>

          </section>

          {/* Simple Clean Tech Grid */}
          <section className="space-y-8">
            <div className="text-center space-y-1">
              <h3 className="font-display text-2xl uppercase tracking-widest text-accent">
                Core Technology Stack
              </h3>
              <p className="font-body text-xs text-slate-300 max-w-md mx-auto">
                Built using robust tools optimized for speed, security, and low server footprints.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { name: 'React & Tailwind', role: 'Frontend Interface', desc: 'Loads pages instantly with smooth interactive buttons, menus, and responsive layouts.' },
                { name: 'FastAPI & Python', role: 'Async Server Logic', desc: 'Provides fast and secure API endpoints to fetch sections and load rosters.' },
                { name: 'SQLite Database', role: 'Low-Overhead Storage', desc: 'Configured with Write-Ahead Logging (WAL) to run efficiently on small server instances.' },
                { name: 'Docker & Kubernetes', role: 'Container Deployment', desc: 'Packaged with Docker and Helm charts for self-healing runs on any virtual machine or cluster.' }
              ].map((tech, idx) => (
                <div key={idx} className="bg-dark/40 border border-primary/10 rounded-2xl p-5 hover:border-accent/20 transition-all duration-200 shadow-md">
                  <h4 className="font-display text-base font-bold text-white uppercase tracking-wider">{tech.name}</h4>
                  <p className="text-[11px] font-body text-accent uppercase font-semibold tracking-wider mt-0.5">{tech.role}</p>
                  <p className="text-xs font-body text-slate-200 leading-relaxed mt-2">{tech.desc}</p>
                </div>
              ))}
            </div>
          </section>

        </div>
        <Footer />
      </div>
    </PageWrapper>
  )
}
