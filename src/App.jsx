import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Dashboard from './components/Dashboard';
import IssuesList from './components/IssuesList'; 
import IssueDetails from './components/IssueDetails';
import AuthorDetails from './components/AuthorDetails';
import AuthorsList from './components/AuthorsList';
import Header from './components/Header';

function App() {
  return (
    <Router>
      <div className="app-container">
        <Header /> 
        <Routes>        
          <Route path="/" element={<Dashboard />} />
          <Route path="/repositories/:id/issues" element={<IssuesList />} />
          <Route path="/repositories/:id/authors" element={<AuthorsList />} />
          <Route path="/issues/:id" element={<IssueDetails />} />
          <Route path="/repositories/:repoId/authors/:authorId" element={<AuthorDetails />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;