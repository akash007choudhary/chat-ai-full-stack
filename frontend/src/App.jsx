import "./App.css";
import Sidebar from "./Sidebar.jsx";
import Chatwindow from "./Chatwindow.jsx";
import { Mycontext } from "./Mycontext.jsx";
function App() {
  const providervalues = {};
  return (
    <div className="app">
      <Mycontext.Provider value={providervalues}>
        <Sidebar></Sidebar>
        <Chatwindow></Chatwindow>
      </Mycontext.Provider>
    </div>
  );
}

export default App;
