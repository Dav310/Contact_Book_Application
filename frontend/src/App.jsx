import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import ContactList from '@/modules/contacts/pages/ContactList';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<ContactList />} />
      </Routes>
    </Router>
  );
}

export default App;
