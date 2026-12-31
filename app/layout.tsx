import type {Metadata} from "next";
import "./globals.css";
export const metadata:Metadata={title:"ResumeLens | AI CV Analyzer",description:"Compare your resume with a job description and identify relevant skills and improvements."};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>;}
