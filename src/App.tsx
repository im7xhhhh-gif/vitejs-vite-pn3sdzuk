import React, { useState } from 'react';
import { Users, LayoutDashboard, LogOut, GraduationCap, Search, BookUser, Menu, X } from 'lucide-react';
import Login from './components/Login';
import StudentDetail from './components/StudentDetail';
import ProfessorDirectory from './components/ProfessorDirectory';
import { User, Student, ViewState } from './types';
import { MOCK_STUDENTS } from './services/mockData';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [viewState, setViewState] = useState<ViewState>('LOGIN');
  const [students, setStudents] = useState<Student[]>(MOCK_STUDENTS);
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Authentication Handlers
  const handleLogin = (userData: User) => {
    setUser(userData);
    
    if (userData.role === 'STUDENT') {
      // If student logs in, find their ID (mock logic matches name)
      const studentRecord = students.find(s => s.name === userData.name) || students[0];
      setSelectedStudentId(studentRecord.id);
      setViewState('STUDENT_DETAIL');
    } else {
      setViewState('DASHBOARD');
    }
  };

  const handleLogout = () => {
    setUser(null);
    setViewState('LOGIN');
    setSelectedStudentId(null);
    setSearchQuery('');
    setIsMobileMenuOpen(false);
  };

  // Data Handlers
  const handleUpdateStudent = (updatedStudent: Student) => {
    setStudents(prev => prev.map(s => s.id === updatedStudent.id ? updatedStudent : s));
  };

  const handleNavClick = (action: () => void) => {
    action();
    setIsMobileMenuOpen(false);
  };

  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    s.group.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Render Logic
  if (!user || viewState === 'LOGIN') {
    return <Login onLogin={handleLogin} />;
  }

  const selectedStudent = students.find(s => s.id === selectedStudentId);

  return (
    <div className="flex h-screen bg-slate-100 font-sans">
      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden animate-fade-in"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed md:static inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white flex flex-col shadow-xl 
        transition-transform duration-300 ease-in-out
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-600 p-2 rounded-lg">
               <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight">IES EL CAMINAS</h1>
              <p className="text-xs text-slate-400">Intranet</p>
            </div>
          </div>
          <button 
            onClick={() => setIsMobileMenuOpen(false)}
            className="md:hidden text-slate-400 hover:text-white"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <nav className="flex-grow p-4 space-y-2">
          {user.role === 'TEACHER' && (
            <button 
              onClick={() => handleNavClick(() => { setViewState('DASHBOARD'); setSelectedStudentId(null); })}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 hover:translate-x-1 ${viewState === 'DASHBOARD' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
            >
              <LayoutDashboard className="w-5 h-5" />
              <span>Dashboard</span>
            </button>
          )}
          
          <div className="pt-4 pb-2 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Academic
          </div>
          
          <button 
            onClick={() => handleNavClick(() => {
              if (user.role === 'STUDENT') {
                // For student, ensure we select their record
                const myRecord = students.find(s => s.name === user.name);
                if (myRecord) setSelectedStudentId(myRecord.id);
                setViewState('STUDENT_DETAIL');
              } else {
                // For admin, maybe go to dashboard if they click "Students" generally, 
                // or stay if viewing detail. Let's make it go to dashboard for Admin.
                setViewState('DASHBOARD');
                setSelectedStudentId(null);
              }
            })}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 hover:translate-x-1 ${viewState === 'STUDENT_DETAIL' && (user.role === 'STUDENT' || selectedStudentId) ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
          >
            <Users className="w-5 h-5" />
            <span>{user.role === 'TEACHER' ? 'Students Directory' : 'My Record'}</span>
          </button>

          <button 
             onClick={() => handleNavClick(() => { setViewState('PROFESSORS'); setSelectedStudentId(null); })}
             className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 hover:translate-x-1 ${viewState === 'PROFESSORS' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
           >
             <BookUser className="w-5 h-5" />
             <span>Professors</span>
           </button>

        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center space-x-3 mb-4 px-2">
            <img src={user.avatar} alt="User" className="w-8 h-8 rounded-full bg-slate-700" />
            <div className="overflow-hidden">
              <p className="text-sm font-medium truncate">{user.name}</p>
              <p className="text-xs text-slate-400 truncate capitalize">{user.role === 'TEACHER' ? 'Administrator' : 'Student'}</p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center space-x-2 p-2 rounded border border-slate-700 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors text-sm"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile Header */}
        <header className="md:hidden bg-slate-900 text-white p-4 flex items-center justify-between shadow-md z-30 relative">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsMobileMenuOpen(true)}
              className="p-1 hover:bg-slate-800 rounded text-slate-300 hover:text-white"
            >
              <Menu className="w-6 h-6" />
            </button>
            <span className="font-bold truncate">IES EL CAMINAS</span>
          </div>
          <button onClick={handleLogout} className="text-slate-300 hover:text-white">
            <LogOut className="w-5 h-5" />
          </button>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-auto p-4 md:p-8 bg-slate-100">
          
          {viewState === 'DASHBOARD' && user.role === 'TEACHER' && (
            <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">Student Administration</h2>
                  <p className="text-slate-500">Select a student to manage grades and absences.</p>
                </div>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                  <input 
                    type="text" 
                    placeholder="Search students..." 
                    className="pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full md:w-64 transition-shadow focus:shadow-md"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredStudents.map((student, index) => (
                  <button
                    key={student.id}
                    onClick={() => { setSelectedStudentId(student.id); setViewState('STUDENT_DETAIL'); }}
                    style={{ animationDelay: `${index * 100}ms` }}
                    className="opacity-0 animate-slide-up bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:shadow-lg hover:border-blue-300 hover:-translate-y-1 transition-all duration-300 flex items-center space-x-4 text-left group"
                  >
                    <img src={student.avatar} alt={student.name} className="w-12 h-12 rounded-full bg-slate-100 group-hover:scale-110 transition-transform duration-300" />
                    <div>
                      <h3 className="font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">{student.name}</h3>
                      <p className="text-sm text-slate-500">{student.group}</p>
                    </div>
                  </button>
                ))}
                {filteredStudents.length === 0 && (
                  <div className="col-span-full text-center py-12 text-slate-400 animate-fade-in">
                    No students found matching "{searchQuery}"
                  </div>
                )}
              </div>
            </div>
          )}

          {(viewState === 'STUDENT_DETAIL' && selectedStudent) && (
            <div className="max-w-5xl mx-auto">
              <StudentDetail 
                student={selectedStudent} 
                currentUser={user}
                onBack={() => {
                  if (user.role === 'TEACHER') {
                    setViewState('DASHBOARD');
                    setSelectedStudentId(null);
                  }
                }}
                onUpdateStudent={handleUpdateStudent}
              />
            </div>
          )}

          {viewState === 'PROFESSORS' && (
            <ProfessorDirectory currentUser={user} />
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
