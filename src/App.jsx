import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { SignedIn, SignedOut, RedirectToSignIn } from '@clerk/clerk-react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Transcribe from './pages/Transcribe';
import Analyze from './pages/Analyze';
import StudyTools from './pages/StudyTools';
import NotesLibrary from './pages/NotesLibrary';
import HowToUse from './pages/HowToUse';
import About from './pages/About';
import Legal from './pages/Legal';

function ProtectedRoute({ children }) {
  return (
    <>
      <SignedIn>{children}</SignedIn>
      <SignedOut><RedirectToSignIn /></SignedOut>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[#0f0e0c] text-stone-100 flex flex-col">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/"           element={<Home />} />
            <Route path="/how-to-use" element={<HowToUse />} />
            <Route path="/about"      element={<About />} />
            <Route path="/legal"      element={<Legal />} />
            <Route path="/transcribe" element={<ProtectedRoute><Transcribe /></ProtectedRoute>} />
            <Route path="/analyze"    element={<ProtectedRoute><Analyze /></ProtectedRoute>} />
            <Route path="/study"      element={<ProtectedRoute><StudyTools /></ProtectedRoute>} />
            <Route path="/notes"      element={<ProtectedRoute><NotesLibrary /></ProtectedRoute>} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}
