import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ApiProvider } from './context/ApiContext';
import { useApi } from './context/ApiContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ApiKeyModal from './components/ApiKeyModal';
import Home from './pages/Home';
import Transcribe from './pages/Transcribe';
import Analyze from './pages/Analyze';
import StudyTools from './pages/StudyTools';
import NotesLibrary from './pages/NotesLibrary';
import HowToUse from './pages/HowToUse';
import About from './pages/About';

function AppInner() {
  const { showModal } = useApi();
  return (
    <div className="min-h-screen bg-[#0f0e0c] text-stone-100 flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/"           element={<Home />} />
          <Route path="/transcribe" element={<Transcribe />} />
          <Route path="/analyze"    element={<Analyze />} />
          <Route path="/study"      element={<StudyTools />} />
          <Route path="/notes"      element={<NotesLibrary />} />
          <Route path="/how-to-use" element={<HowToUse />} />
          <Route path="/about"      element={<About />} />
        </Routes>
      </main>
      <Footer />
      {showModal && <ApiKeyModal />}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ApiProvider>
        <AppInner />
      </ApiProvider>
    </BrowserRouter>
  );
}
