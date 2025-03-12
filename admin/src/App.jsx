// eslint-disable-next-line no-unused-vars
import React, { useState } from "react";
import AdminLogin from "./Pages/AdminLogin/AdminLogin";
import Navbar from "./Components/Navbar/Navbar";
import Admin from "./Pages/Admin/Admin";

const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false); // ✅ Track login state

  return (
    <div>
      {!isAuthenticated ? (
        <AdminLogin setIsAuthenticated={setIsAuthenticated} /> // ✅ Pass setIsAuthenticated to AdminLogin
      ) : (
        <>
          <Navbar />
          <Admin />
        </>
      )}
    </div>
  );
};

export default App;
