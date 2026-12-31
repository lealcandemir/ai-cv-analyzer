const skills = ["JavaScript","TypeScript","React","Next.js","Node.js","HTML","CSS","Tailwind CSS","Python","Java","C#","C++",".NET","SQL","PostgreSQL","MySQL","MongoDB","Supabase","REST API","GraphQL","Git","GitHub","Docker","Kubernetes","AWS","Azure","Firebase","Flutter","Dart","React Native","Expo","Figma","UI/UX","Excel","Power BI","Tableau","Google Analytics","GA4","GTM","Google Ads","Meta Ads","SEO","SEM","Shopify","WordPress","CRM","Salesforce","Agile","Scrum","Testing","Jest","Playwright","CI/CD","Linux","Machine Learning","Data Analysis","Project Management","Customer Service","Communication","Copywriting","Digital Marketing","E-commerce","Financial Reporting","Accounting","Analytics","A/B Testing","Accessibility","Responsive Design","Performance Optimization","Problem Solving","English","Turkish","Leadership","Teamwork"];
export const MAX_TEXT=25000;
const normalize=(s:string)=>s.normalize("NFKC").toLowerCase().replace(/[–—]/g,"-");
function has(text:string,word:string){const escaped=normalize(word).replace(/[.*+?^$\{\}()|[\]\\]/g,"\\$&");return new RegExp(`(?:^|[^a-z0-9])${escaped}(?=$|[^a-z0-9])`,"i").test(normalize(text));}
export type Analysis={score:number;coverage:number;structure:number;matched:string[];missing:string[];checks:{name:string;passed:boolean}[];suggestions:string[]};
export function analyzeResume(resume:string,job:string):Analysis {
 const required=skills.filter(s=>has(job,s));
 const matched=required.filter(s=>has(resume,s)),missing=required.filter(s=>!has(resume,s));
 const coverage=required.length?Math.round(matched.length/required.length*100):0;
 const checks=[
 {name:"Contact information",passed:/[\w.+-]+@[\w.-]+\.[a-z]{2,}/i.test(resume)||/\+?\d[\d\s().-]{8,}\d/.test(resume)},
 {name:"Experience or projects",passed:/experience|projects?|employment|work history|deneyim|projeler/i.test(resume)},
 {name:"Skills section",passed:/\bskills\b|technical skills|yetkinlik|beceriler/i.test(resume)},
 {name:"Education or training",passed:/education|university|degree|training|eğitim|üniversite/i.test(resume)},
 {name:"Quantified evidence",passed:/\b\d{1,3}(?:\.\d+)?\s*%|\b\d+\s+(?:users|clients|projects|customers|orders|applications)/i.test(resume)}
 ];
 const structure=checks.filter(x=>x.passed).length*20;
 const score=Math.round(coverage*.7+structure*.3);
 const suggestions:string[]=[];
 if(!required.length)suggestions.push("The job description has no skills recognized by this demo. Add a more detailed description; keyword coverage is not meaningful yet.");
 if(missing.length)suggestions.push("Review the missing keywords. Add only skills you genuinely have, supported by specific examples.");
 if(!checks[4].passed)suggestions.push("Add accurate measurable outcomes, such as time saved, projects completed, or performance improvements.");
 if(!checks[1].passed)suggestions.push("Include an Experience or Projects section with your role, tools and achievements.");
 if(!checks[2].passed)suggestions.push("Add a clearly labeled Skills section with relevant tools and technologies.");
 if(!checks[0].passed)suggestions.push("Include an appropriate contact method in the version you submit to employers.");
 if(!checks[3].passed)suggestions.push("Include relevant education, training or certifications.");
 if(matched.length)suggestions.push("Connect your matched skills to concrete accomplishments rather than listing them without context.");
 if(!suggestions.length)suggestions.push("Review wording for accuracy and tailor each bullet to this specific role.");
 return {score,coverage,structure,matched,missing,checks,suggestions};
}
export const SAMPLE_RESUME=`Alex Morgan
alex@example.test | Portfolio: example.test
SUMMARY
Junior front-end developer building accessible web applications.
SKILLS
JavaScript, TypeScript, React, Next.js, HTML, CSS, Git, REST API, Responsive Design.
PROJECTS
Built 3 projects with React and TypeScript, integrating REST API endpoints.
Improved dashboard load time by 24% through component optimization.
EDUCATION
Web Development Certificate, 2026.`;
export const SAMPLE_JOB=`Junior Front-End Developer
We are looking for a developer to build modern web experiences with JavaScript, TypeScript, React, Next.js, HTML, CSS, Git and REST API.
Experience with Tailwind CSS, Testing, Accessibility and Responsive Design is preferred. Collaborate with the team to improve product quality.`;
