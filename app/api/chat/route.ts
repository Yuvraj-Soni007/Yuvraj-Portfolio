import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { messages } = await request.json();
    const lastMessage = messages[messages.length - 1]?.content?.toLowerCase() || "";

    let reply = "Hello! I am Yuvraj's AI Assistant. I can answer questions about his education (7.93 CGPA), internships (Queens Of Change Foundation, Zetheta Algorithms, SWET), campus leadership (Floor Student Representative 2026–2027), LeetCode problem solving (42 solved: 11 Easy, 22 Medium, 9 Hard), certifications, and projects (CodeForge, ResumeAI, Facial Expression Recognition). Ask away!";

    if (lastMessage.includes("skills") || lastMessage.includes("tech") || lastMessage.includes("stack") || lastMessage.includes("languages")) {
      reply = "Yuvraj's skills span Languages (Python, Java, C++, JavaScript, SQL, HTML5, CSS3), Frontend & Mobile (React.js, React Native, Tailwind CSS, Responsive UI/UX, Figma), Backend & Databases (Node.js, Express.js, Flask, RESTful APIs, MongoDB, MySQL, JWT Auth), AI/ML & IoT (TensorFlow, PyTorch, OpenCV, Scikit Learn, NumPy, Pandas, LLMs, NLP, IoT Fundamentals), and Core CS & Tools (DSA, Docker, Git, GitHub, Linux).";
    } else if (lastMessage.includes("fsr") || lastMessage.includes("achieve") || lastMessage.includes("leader") || lastMessage.includes("hostel") || lastMessage.includes("leetcode")) {
      reply = "Yuvraj serves as Floor Student Representative (FSR) for his hostel block floor (Academic Year 2026–2027), holding coordination meetings with the Faculty in Residence (FR) and Hostel Committee, planning and managing events, and contributing innovative initiatives. On LeetCode (https://leetcode.com/u/xDRi7ZBOEQ/), he has solved 42 problems (11 Easy, 22 Medium, 9 Hard) with a 27-day max streak.";
    } else if (lastMessage.includes("experience") || lastMessage.includes("work") || lastMessage.includes("job") || lastMessage.includes("swet") || lastMessage.includes("intern") || lastMessage.includes("zetheta") || lastMessage.includes("queens")) {
      reply = "Yuvraj has completed 3 internships:\n" +
        "1. Mobile App Development Intern at Queens Of Change Foundation (Nov 2026 – Present, Remote): Built cross-platform features for 100+ volunteers and integrated 8+ REST APIs with local offline caching.\n" +
        "2. UI/UX Designer at Zetheta Algorithms Private Limited (Aug 2026 – Sept 2026, Remote): Designed a real-time risk monitoring dashboard with 15+ interactive wireframes & Figma library, streamlining developer handoff by 30%.\n" +
        "3. Junior Manager – Design Team at Shwetansh Welfare And Educational Trust (Apr 2025 – Oct 2025, Remote): Directed visual branding across 25+ digital creatives and earned an official Appraisal Letter and Letter of Recommendation.";
    } else if (lastMessage.includes("contact") || lastMessage.includes("email") || lastMessage.includes("phone") || lastMessage.includes("leetcode")) {
      reply = "You can reach Yuvraj Soni via email at soniyuvi0987@gmail.com, phone at +91-70568-08500, LinkedIn (https://www.linkedin.com/in/yuvraj-soni007/), GitHub (https://github.com/Yuvraj-Soni007), LeetCode (https://leetcode.com/u/xDRi7ZBOEQ/), or X (https://x.com/The_YuvrajSoni).";
    } else if (lastMessage.includes("projects") || lastMessage.includes("portfolio") || lastMessage.includes("codeforge") || lastMessage.includes("resumeai") || lastMessage.includes("facial")) {
      reply = "Yuvraj's flagship projects include:\n" +
        "1. CodeForge: Docker-based online code execution platform supporting 5+ languages with automated test-case suites and sub-second execution analytics.\n" +
        "2. ResumeAI: LLM-powered resume & job matching engine evaluating 15+ metrics and boosting resume keyword alignment by up to 40%.\n" +
        "3. Facial Expression Recognition: MobileNetV3 trained on 35,887 images achieving 94% validation accuracy across 7 emotion classes at 30 FPS.\n" +
        "4. Plus CrackVision, Deep RL Sudoku Solver, Tomato Leaf Disease Detection, and ShopBot Diva.";
    } else if (lastMessage.includes("education") || lastMessage.includes("college") || lastMessage.includes("vit") || lastMessage.includes("graduation") || lastMessage.includes("cgpa")) {
      reply = "Yuvraj is pursuing a B.Tech in Computer Science and Engineering (AI/ML) at Vellore Institute of Technology (VIT), Bhopal (2023–2027) with a 7.93 CGPA.";
    } else if (lastMessage.includes("certif") || lastMessage.includes("course") || lastMessage.includes("licens")) {
      reply = "Yuvraj holds 7 certifications: Oracle Java Foundations Associate (Oracle), MERN Full Stack Certification (Ethnus), Applied Machine Learning in Python (University of Michigan), Gen AI Academy (Google Cloud), Graph Theory Programming Camp (AlgoUniversity), Google IT Support Professional Certificate (Google), and Russian as a Foreign Language (Synergy University).";
    }

    return NextResponse.json({
      role: "assistant",
      content: reply,
    });
  } catch (error) {
    console.error("Chat API routing exception:", error);
    return NextResponse.json({ error: "Failed to process message." }, { status: 500 });
  }
}
