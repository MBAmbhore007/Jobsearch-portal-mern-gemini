//Modules imported
import express from "express";
import axios from "axios";
import { dirname } from "path";
import { fileURLToPath } from "url";
const __dirname = dirname(fileURLToPath(import.meta.url));
import bodyParser from "body-parser";
import bcrypt from "bcrypt";
import db from "./views/db.js";
import Person from "./models/person.js";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
dotenv.config();

const app = express();


//port number defined
const port = process.env.PORT || 3000;

//for serving static files
app.use(express.static("public"));
app.use(bodyParser.json()); // For JSON bodies

app.use(bodyParser.urlencoded({ extended: true }));

const rapidapiKey = process.env.rapidapiKey;
const rapidapiHost = process.env.rapidapiHost;
const TwoFour_hrs_API_URL = "https://active-jobs-db.p.rapidapi.com/active-ats-24h";
const SevenDays_API_URL = "https://active-jobs-db.p.rapidapi.com/active-ats-7d";
const JobSalary_API_URL = "https://jsearch.p.rapidapi.com/estimated-salary";
const config = {
  headers: { 'x-rapidapi-key': `${rapidapiKey}` ,'x-rapidapi-host': `${rapidapiHost}` }
};

//log in page
app.get("/", (req, res) => {
  res.render("login.ejs");
});

app.get("/signup.ejs", (req, res) => { 
  res.render("signup.ejs");
}
);

app.post("/signup", async (req, res) => {
  const data={
    name: req.body.username,
    password: req.body.password
  }
  //check user already exists
  const ExistingUser= await Person.findOne({name: data.name});
  if(ExistingUser){
    
    return res.render("signup.ejs", { message: "User already exists" });
  }
  //hashing password
  const saltRounds = 10; // Number of salt rounds
  const hashedPassword = await bcrypt.hash(data.password, saltRounds);
  data.password= hashedPassword; // Update the password with the hashed password

  const UserData= await Person.insertMany(data);
  console.log(UserData);
  res.render("login.ejs", { message: "User created successfully" });
}
);

//login page  
app.post("/login", async(req,res)=>{
  try{
    const username=req.body.username;
  const password=req.body.password;
  //check user exits
  const checkUser= await Person.findOne({name: username});
  if(!checkUser){
    console.log("User does not exist");
    return res.render("login.ejs", { message: "User does not exist" });
  }
  //check password
  const isMatch= await bcrypt.compare(password, checkUser.password);
  if(!isMatch){
    console.log("Incorrect password");
    return res.render("login.ejs", { message: "Incorrect password" });
  }
  //if everything is correct
  console.log("Login successful");
  res.sendFile(__dirname + "/index.html");

  }
  catch(error){
    console.error(error);
    res.status(500).send("Incorrect username or password");
  }
})


//render out main page
/*app.get("/", (req, res) => {
  res.sendFile(__dirname + "/public/index.html");
  }); 
  */


//render out 24 hours page
/*app.get("/get-24hrs", async(req, res) => {
    const JobRole= req.query.jobRole;
    const Location= req.query.Loc;
    console.log(JobRole, Location);
    try{
        const response = await axios.get(TwoFour_hrs_API_URL,{params:{title_filter:JobRole, location_filter:Location},limit: '10',
          offset: '0'},config);
        const data = response.data;
        console.log(data);
        res.render("24hrs.ejs", { title: "24 Hours", data });
    }
    catch(err){
        console.log(err);
    }
  }); */
  //render the 24 hours page
  app.get("/TwoFourHrs", (req, res) => {
    res.render("TwoFourHrs.ejs");
  });

  //render 7 Days page
  app.get("/sevenDays", (req, res) => {
    res.render("sevenDays.ejs");
  } );

   //render Job Search web page
   app.get('/JobSearch', (req,res)=>{
    res.render("JobSearch.ejs");
  });

  //render Job Salary web page
  app.get('/JobSalary', (req,res)=>{
    res.render("JobSalary.ejs");
  });
  
  //hit 24hrs api
  app.get("/get-24hrs", async(req, res) => {
    const options = {
      method: 'GET',
      url: TwoFour_hrs_API_URL,
      params: {
        limit: '10',
        offset: '0',
        title_filter: req.query.jobRole,
        location_filter: req.query.Loc,
        description_type: 'text'
      },
      headers: {
        'x-rapidapi-key': rapidapiKey,
        'x-rapidapi-host': rapidapiHost
      }
    };
    
    try {
      const response = await axios.request(options);
      console.log(response.data);
      const data = response.data;
      res.render("TwoFourHrs.ejs", { data });
    } catch (error) {
      console.error(error);
      res.render('TwoFourHrs.ejs', { data: [] });
    }

  });

  //hit 7 days api
  app.get("/get-7days", async(req, res) => {
    const options = {
      method: 'GET',
      url: SevenDays_API_URL,
      params: {
        limit: '10',
        offset: '0',
        title_filter: req.query.jobRole,
        location_filter: req.query.Loc,
        description_type: 'text'
      },
      headers: {
        'x-rapidapi-key': rapidapiKey,
        'x-rapidapi-host': rapidapiHost
      }
    };
    
    try {
      const response = await axios.request(options);
      console.log(response.data);
      const data = response.data;
      res.render("sevenDays.ejs", { data });
    } catch (error) {
      console.error(error);
    }

  });

 
//render out the job search page
app.get("/get-Jobs", async(req, res) => {
  const options = {
    method: 'GET',
    url: TwoFour_hrs_API_URL,
    params: {
    query: req.query.jobRole,
    page: '1',
    num_pages: '1',
    country: 'us',
    date_posted: 'all'
    },
    headers: {
      'x-rapidapi-key': rapidapiKey,
      'x-rapidapi-host': rapidapiHost
    }
  };
  
  try {
    const response = await axios.request(options);
    console.log(response.data);
    const data = response.data;
    res.render("JobSearch.ejs", { data });
  } catch (error) {
    console.error(error);
  }

});

//render Salary page  
app.get("/get-salary", async(req, res) => {
  const options = {
    method: 'GET',
    url: JobSalary_API_URL,
    params: {
      limit: '10',
      offset: '0',
      job_title: req.query.jobRole,
      location: req.query.Loc,
      years_of_experience: req.query.experience,
      description_type: 'text'
    },
    headers: {
      'x-rapidapi-key': rapidapiKey,
      'x-rapidapi-host': 'jsearch.p.rapidapi.com'
    }
  };
  
  try {
    const response = await axios.request(options);
    console.log(response.data);
    const data = response.data.data;
    
    res.render("JobSalary.ejs", { data });
  } catch (error) {
    console.error(error);
  }

});


// GEMINI AI code
app.get("/JobInsightAI", (req, res) => {
  res.sendFile(__dirname + "/chat.html");
});




app.post("/JobInsightAI/api/content", async(req, res) => {
   try{
    const data= req.body.question;
    const newData= await main(data);
    console.log("Data got from AI:",newData);
    res.send({ res: newData });
    console.log("GET request received with data:", data);
   }
   catch (error) {
    console.error("Error processing request:", error);
    res.status(500).send("Internal Server Error");
   }
});


const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

async function main(data) {
  const response = await ai.models.generateContent({
    model: "gemini-2.0-flash",
    //contents: "Explain which is better movie superman of henry cavil or recently relased superman movie in a few words",
    contents: data,
  });
  //console.log(response.text);
  return response.text;
}

/*main().catch((error) => {
  console.error("Error generating content:", error);
});*/





app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
  });