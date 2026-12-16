import "./Sidebar.css";
import { useContext, useEffect } from "react";
import { Mycontext } from "./Mycontext.jsx";
import {v1 as uuidv1} from "uuid";


function Sidebar(){
return (
        <section className="sidebar">
            <button >
                <img src="src/assets/blacklogo.png" alt="gpt logo" className="logo"></img>
                <span><i className="fa-solid fa-pen-to-square"></i></span>
            </button>


            <ul className="history">
               
                    <li> history 1 </li>
                    <li> history 2 </li>
                    <li> hostry 3</li>
                
            </ul>
 
            <div className="sign">
                <p>By AkasH &hearts;</p>
            </div>
        </section>
    )
}
    

export default Sidebar;