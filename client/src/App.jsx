import {
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  ClipboardList,
  GraduationCap,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Mail,
  Moon,
  Palette,
  Rocket,
  ShieldCheck,
  Sparkles,
  Sun,
  UploadCloud,
  UserRound
} from "lucide-react";
import { motion } from "framer-motion";
import toast, { Toaster } from "react-hot-toast";
import { BrowserRouter, Link, Navigate, Route, Routes, useNavigate, useParams } from "react-router-dom";
import React from "react";
import { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import api, { SERVER_BASE_URL } from "./api.js";

const blankAuth = { name: "", email: "", password: "", role: "user" };
const universities = [
  "Indian Institute of Science (IISc), Bengaluru",
  "Indian Institute of Technology Bombay",
  "Indian Institute of Technology Delhi",
  "Indian Institute of Technology Madras",
  "Indian Institute of Technology Kanpur",
  "Indian Institute of Technology Kharagpur",
  "Indian Institute of Technology Roorkee",
  "Indian Institute of Technology Guwahati",
  "University of Delhi",
  "Jawaharlal Nehru University",
  "Banaras Hindu University",
  "Jadavpur University",
  "Anna University",
  "University of Hyderabad",
  "Savitribai Phule Pune University",
  "Jamia Millia Islamia",
  "Vellore Institute of Technology",
  "BITS Pilani",
  "Manipal Academy of Higher Education",
  "Amity University"
];
const coursesByStream = {
  Engineering: ["BTech Computer Science", "BTech Information Technology", "BTech Electronics", "BTech Mechanical", "BTech Civil", "MTech Computer Science"],
  ComputerApplications: ["BCA", "MCA", "BSc Computer Science", "MSc Computer Science"],
  Management: ["BBA", "MBA", "PGDM"],
  Commerce: ["BCom", "MCom", "BCom Hons"],
  Science: ["BSc Mathematics", "BSc Physics", "BSc Chemistry", "MSc Mathematics", "MSc Data Science"],
  Arts: ["BA English", "BA Economics", "BA Psychology", "MA English", "MA Economics"],
  Design: ["BDes", "MDes", "Diploma in UI/UX Design"]
};
const streamLabels = {
  Engineering: "Engineering",
  ComputerApplications: "Computer Applications",
  Management: "Management",
  Commerce: "Commerce",
  Science: "Science",
  Arts: "Arts",
  Design: "Design"
};

function saveSession(data, setUser) {
  localStorage.setItem("placementToken", data.token);
  localStorage.setItem("placementUser", JSON.stringify(data.user));
  setUser(data.user);
}

function getStoredUser() {
  const stored = localStorage.getItem("placementUser");
  return stored ? JSON.parse(stored) : null;
}

function resumeUrl(path) {
  if (!path) return "";
  return path.startsWith("http") ? path : `${SERVER_BASE_URL}${path}`;
}

export default function App() {
  const [user, setUser] = useState(getStoredUser);
  const [theme, setTheme] = useState(localStorage.getItem("placementTheme") || "aura");

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("placementTheme", theme);
  }, [theme]);

  function logout() {
    localStorage.removeItem("placementToken");
    localStorage.removeItem("placementUser");
    setUser(null);
    toast.success("Logged out");
  }

  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/" element={user ? <Navigate to="/dashboard" /> : <AuthPage setUser={setUser} theme={theme} setTheme={setTheme} />} />
        <Route path="/dashboard" element={user ? <Navigate to="/dashboard/dashboard" replace /> : <Navigate to="/" />} />
        <Route path="/dashboard/:tab" element={user ? <Dashboard user={user} setUser={setUser} logout={logout} theme={theme} setTheme={setTheme} /> : <Navigate to="/" />} />
        <Route path="*" element={<Navigate to={user ? "/dashboard/dashboard" : "/"} replace />} />
      </Routes>
    </BrowserRouter>
  );
}

function AuthPage({ setUser, theme, setTheme }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState(blankAuth);
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState("admin");
  const roleDetails = {
    admin: {
      title: "Admin",
      subtitle: "PlacementX control center",
      points: [
        "Predefined account only, so no one can create another admin from signup.",
        "Tracks students, recruiters, jobs, and applications from one dashboard.",
        "Can monitor recruiter activity and open or close job posts."
      ]
    },
    user: {
      title: "User",
      subtitle: "Student placement profile",
      points: [
        "Creates a complete student profile with course, CGPA, skills, and resume.",
        "Applies to open jobs only when recruiters are live and open for hiring.",
        "Gets notifications when resume skills match recruiter job criteria."
      ]
    },
    recruiter: {
      title: "Recruiter",
      subtitle: "Hiring and candidate shortlisting",
      points: [
        "Creates a company profile and marks whether hiring is live or open.",
        "Posts jobs with skills, qualification, CGPA, and course criteria.",
        "Shortlists applicants based on resume skill match and qualification."
      ]
    }
  };

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    try {
      const path = mode === "login" ? "/auth/login" : "/auth/register";
      const payload =
        mode === "login" ? { email: form.email, password: form.password } : form;
      const response = await api.post(path, payload);
      if (mode === "signup" && response.data.requiresOtp) {
        setOtpSent(true);
        setOtp("");
        toast.success("OTP sent to your email. Verify to finish signup.");
        return;
      }

      saveSession(response.data, setUser);
      toast.success("Welcome back");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not connect to server");
    } finally {
      setLoading(false);
    }
  }

  async function verifyOtp() {
    setLoading(true);
    try {
      const response = await api.post("/auth/otp/verify", { email: form.email, otp });
      saveSession(response.data, setUser);
      toast.success("OTP verified");
    } catch (error) {
      toast.error(error.response?.data?.message || "Invalid OTP");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <ThemeSwitcher theme={theme} setTheme={setTheme} floating />
      <section className="auth-hero">
        <div className="hero-grid-glow" />
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="hero-copy"
        >
          <span className="eyebrow"><Sparkles size={16} /> Future-ready Placement Command Center</span>
          <h1>PlacementX</h1>
          <p>
            A polished portal for students, recruiters, and admins with animated dashboards,
            smarter job matching, OTP access, social sign-in, and automated email alerts.
          </p>
          <div className="signal-row">
            <span><Rocket size={16} /> AI-ready workflows</span>
            <span><KeyRound size={16} /> OTP secured</span>
            <span><Palette size={16} /> Multi-theme UI</span>
          </div>
          <div className="role-strip">
            <RoleCard
              active={selectedRole === "admin"}
              icon={<ShieldCheck />}
              title="Admin"
              text="Predefined account"
              onClick={() => setSelectedRole("admin")}
            />
            <RoleCard
              active={selectedRole === "user"}
              icon={<GraduationCap />}
              title="User"
              text="Resume and applications"
              onClick={() => setSelectedRole("user")}
            />
            <RoleCard
              active={selectedRole === "recruiter"}
              icon={<Building2 />}
              title="Recruiter"
              text="Jobs and candidates"
              onClick={() => setSelectedRole("recruiter")}
            />
          </div>
          <RoleAbout details={roleDetails[selectedRole]} />
        </motion.div>

        <motion.form
          initial={{ opacity: 0, x: 32 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.55, delay: 0.1 }}
          className="auth-card"
          onSubmit={submit}
        >
          <div className="switcher">
            <button type="button" className={mode === "login" ? "active" : ""} onClick={() => { setMode("login"); setOtpSent(false); setOtp(""); }}>
              Login
            </button>
            <button type="button" className={mode === "signup" ? "active" : ""} onClick={() => { setMode("signup"); setOtpSent(false); setOtp(""); }}>
              Sign up
            </button>
          </div>

          {mode === "signup" && !otpSent && (
            <Field label="Name">
              <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
            </Field>
          )}

          <Field label="Email">
            <input type="email" value={form.email} onChange={(event) => { setForm({ ...form, email: event.target.value }); setOtpSent(false); setOtp(""); }} required disabled={otpSent} />
          </Field>

          {!otpSent && (
            <Field label="Password">
            <input type="password" value={form.password} onChange={(event) => { setForm({ ...form, password: event.target.value }); setOtpSent(false); setOtp(""); }} minLength="6" required disabled={otpSent} />
            </Field>
          )}

          {mode === "signup" && !otpSent && (
            <Field label="Role">
              <select value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}>
                <option value="user">User</option>
                <option value="recruiter">Recruiter</option>
              </select>
            </Field>
          )}

          {!otpSent && (
            <button className="primary" disabled={loading}>
            {loading ? "Please wait..." : mode === "login" ? "Login" : "Create profile"}
            </button>
          )}

          {mode === "signup" && otpSent && (
            <div className="otp-box">
              <div>
                <strong>Verify signup OTP</strong>
                <span>Enter the 6-digit code sent to {form.email} to activate your account.</span>
              </div>
              <div className="otp-row">
                <input value={otp} onChange={(event) => setOtp(event.target.value)} placeholder="6-digit OTP" inputMode="numeric" />
                <button className="primary small" type="button" disabled={loading || !otp} onClick={verifyOtp}>
                  Verify
                </button>
              </div>
            </div>
          )}
        </motion.form>
      </section>
    </main>
  );
}

function Dashboard({ user, setUser, logout, theme, setTheme }) {
  const { tab } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navItems =
    user.role === "recruiter"
      ? [
          { id: "dashboard", label: "Dashboard", icon: <ClipboardList size={18} /> },
          { id: "jobs", label: "Jobs", icon: <BriefcaseBusiness size={18} /> },
          { id: "applications", label: "Applications", icon: <Mail size={18} /> },
          { id: "notifications", label: "Notifications", icon: <Mail size={18} /> },
          { id: "shortlist", label: "Shortlist", icon: <CheckCircle2 size={18} /> },
          { id: "profile", label: "Profile", icon: <UserRound size={18} /> }
        ]
      : user.role === "user"
        ? [
            { id: "dashboard", label: "Dashboard", icon: <ClipboardList size={18} /> },
            { id: "jobs", label: "Jobs", icon: <BriefcaseBusiness size={18} /> },
            { id: "notifications", label: "Notifications", icon: <Mail size={18} /> },
            { id: "profile", label: "Profile", icon: <UserRound size={18} /> }
          ]
        : [
            { id: "dashboard", label: "Dashboard", icon: <ClipboardList size={18} /> },
            { id: "students", label: "Students", icon: <GraduationCap size={18} /> },
            { id: "recruiters", label: "Recruiters", icon: <Building2 size={18} /> },
            { id: "jobs", label: "Jobs", icon: <BriefcaseBusiness size={18} /> },
            { id: "applications", label: "Applications", icon: <Mail size={18} /> }
          ];
  const allowedTabs = navItems.map((item) => item.id);
  const activeTab = allowedTabs.includes(tab) ? tab : "dashboard";

  function goToTab(nextTab) {
    navigate(`/dashboard/${nextTab}`);
  }

  async function refresh() {
    setLoading(true);
    try {
      const path =
        user.role === "admin"
          ? "/admin/dashboard"
          : user.role === "recruiter"
            ? "/recruiters/dashboard"
            : "/users/dashboard";
      const response = await api.get(path);
      setData(response.data);
    } catch (error) {
      toast.error(error.response?.data?.message || "Dashboard API is not reachable");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, [user.role]);

  useEffect(() => {
    if (!allowedTabs.includes(tab)) {
      navigate("/dashboard/dashboard", { replace: true });
    }
  }, [tab, user.role]);

  return (
    <main className="dashboard">
      <aside className="sidebar">
        <Link to="/dashboard" className="brand">
          <LayoutDashboard size={22} />
          <span>PlacementX</span>
        </Link>
        <ThemeSwitcher theme={theme} setTheme={setTheme} />
        <div className="profile-chip">
          <UserRound />
          <div>
            <strong>{user.name}</strong>
            <span>{user.role}</span>
          </div>
        </div>
        <nav className="side-nav">
          {navItems.map((item) => (
            <Link
              key={item.id}
              className={activeTab === item.id ? "active" : ""}
              to={`/dashboard/${item.id}`}
              aria-current={activeTab === item.id ? "page" : undefined}
            >
              {item.icon} {item.label}
            </Link>
          ))}
        </nav>
        <button type="button" className="ghost" onClick={logout}><LogOut size={18} /> Logout</button>
      </aside>

      <section className="workspace">
        <header className="workspace-header">
          <div>
            <span className="eyebrow">{user.role} portal</span>
            <h2>{tabTitle(user, activeTab)}</h2>
          </div>
          <div className="workspace-actions">
            <span className="live-pill"><Sparkles size={15} /> Futuristic UI</span>
          <button type="button" className="secondary" onClick={refresh} disabled={loading}>
            {loading ? "Loading..." : "Refresh"}
          </button>
          </div>
        </header>

        {user.role === "admin" && <AdminDashboard data={data} refresh={refresh} activeTab={activeTab} setActiveTab={goToTab} />}
        {user.role === "user" && <StudentDashboard user={user} setUser={setUser} data={data} refresh={refresh} activeTab={activeTab} />}
        {user.role === "recruiter" && <RecruiterDashboard user={user} setUser={setUser} data={data} refresh={refresh} activeTab={activeTab} />}
      </section>
    </main>
  );
}

function tabTitle(user, tab) {
  const titles = {
    dashboard: user.role === "admin" ? "Admin Dashboard" : user.role === "recruiter" ? "Recruiter Dashboard" : "Student Dashboard",
    jobs: user.role === "recruiter" ? "Manage Jobs" : "Available Jobs",
    notifications: "Notifications",
    applications: "Applications",
    shortlist: "Candidate Shortlist",
    students: "Students",
    recruiters: "Recruiters",
    profile: "Profile"
  };

  return titles[tab] || "Dashboard";
}

function AdminDashboard({ data, refresh, activeTab, setActiveTab }) {
  const stats = data?.stats || {};
  const chartData = [
    { name: "Students", value: stats.users || 0 },
    { name: "Recruiters", value: stats.recruiters || 0 },
    { name: "Jobs", value: stats.jobs || 0 },
    { name: "Applications", value: stats.applications || 0 }
  ];

  async function toggleJob(job) {
    const status = job.status === "open" ? "closed" : "open";
    await api.patch(`/admin/jobs/${job._id}/status`, { status });
    toast.success(`Job marked ${status}`);
    refresh();
  }

  async function blacklistAccount(userId, duration) {
    const isPermanent = duration === "permanent";
    await api.patch(`/admin/users/${userId}/blacklist`, {
      type: isPermanent ? "permanent" : "temporary",
      days: isPermanent ? undefined : Number(duration),
      reason: isPermanent ? "Permanently blocked by admin" : `Blocked for ${duration} days by admin`
    });
    toast.success("Account blacklisted");
    refresh();
  }

  async function unblockAccount(userId) {
    await api.patch(`/admin/users/${userId}/unblacklist`);
    toast.success("Account unblocked");
    refresh();
  }

  if (activeTab === "students") {
    return (
      <AdminPeopleView
        title="Students"
        people={data?.studentsList || []}
        onBlacklist={blacklistAccount}
        onUnblock={unblockAccount}
      />
    );
  }

  if (activeTab === "recruiters") {
    return (
      <AdminPeopleView
        title="Recruiters"
        people={data?.recruitersList || []}
        onBlacklist={blacklistAccount}
        onUnblock={unblockAccount}
      />
    );
  }

  if (activeTab === "jobs") {
    return <AdminJobsView jobs={data?.allJobs || []} onToggleJob={toggleJob} />;
  }

  if (activeTab === "applications") {
    return <AdminApplicationsView applications={data?.allApplications || []} />;
  }

  return (
    <>
      <div className="stats-grid">
        <Stat icon={<GraduationCap />} label="Students" value={stats.users || 0} onClick={() => setActiveTab("students")} />
        <Stat icon={<Building2 />} label="Recruiters" value={stats.recruiters || 0} onClick={() => setActiveTab("recruiters")} />
        <Stat icon={<BriefcaseBusiness />} label="Jobs" value={stats.jobs || 0} onClick={() => setActiveTab("jobs")} />
        <Stat icon={<ClipboardList />} label="Applications" value={stats.applications || 0} onClick={() => setActiveTab("applications")} />
      </div>
      <section className="dashboard-grid">
        <ChartPanel title="Portal Overview">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="value" fill="#0f766e" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartPanel>
        <LiveIllustration variant="admin" title="Admin Control Room" text="Live view of jobs, recruiters, and student activity." />
      </section>
      <section className="panel">
        <h3>Latest Jobs</h3>
        <div className="cards-list">
          {(data?.latestJobs || []).map((job) => (
            <article className="row-card" key={job._id}>
              <div>
                <strong>{job.title}</strong>
                <span>{job.companyName}</span>
              </div>
              <Badge tone={job.status === "open" ? "success" : "danger"}>{job.status}</Badge>
              <button type="button" className="secondary small" onClick={() => toggleJob(job)}>
                Mark {job.status === "open" ? "closed" : "open"}
              </button>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

function StudentDashboard({ user, setUser, data, refresh, activeTab }) {
  const initialCourse = user.studentProfile?.course || "";
  const initialStream =
    Object.entries(coursesByStream).find(([, courses]) => courses.includes(initialCourse))?.[0] || "Engineering";
  const [profile, setProfile] = useState({
    phone: user.studentProfile?.phone || "",
    college: user.studentProfile?.college || "",
    stream: initialStream,
    course: initialCourse || coursesByStream[initialStream][0],
    graduationYear: user.studentProfile?.graduationYear || "",
    cgpa: user.studentProfile?.cgpa || "",
    skills: user.studentProfile?.skills?.join(", ") || ""
  });
  const [resume, setResume] = useState(null);
  const applications = data?.applications || [];
  const hasResume = Boolean(user.studentProfile?.resumeUrl || resume);
  const appliedJobIds = useMemo(() => new Set(applications.map((item) => item.job?._id)), [applications]);
  const applicationStatusData = buildStatusData(applications);
  const jobMatchData = [
    { name: "Recommended", value: data?.recommendedJobs?.length || 0 },
    { name: "Open Jobs", value: Math.max((data?.openJobs?.length || 0) - (data?.recommendedJobs?.length || 0), 0) }
  ];

  async function saveProfile(event) {
    event.preventDefault();
    if (!user.studentProfile?.resumeUrl && !resume) {
      toast.error("Upload your resume before saving your student profile");
      return;
    }
    const formData = new FormData();
    Object.entries(profile).forEach(([key, value]) => formData.append(key, value));
    if (resume) formData.append("resume", resume);
    const response = await api.put("/users/profile", formData);
    localStorage.setItem("placementUser", JSON.stringify(response.data.user));
    setUser(response.data.user);
    toast.success("Student profile saved");
    refresh();
  }

  async function apply(jobId) {
    try {
      if (!hasResume) {
        toast.error("Upload and save your resume before applying for jobs");
        return;
      }
      await api.post(`/jobs/${jobId}/apply`, { coverNote: "Applied from student dashboard" });
      toast.success("Application submitted");
      refresh();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not apply");
    }
  }

  const dashboardView = (
    <>
      <div className="stats-grid">
        <Stat icon={<Building2 />} label="Live recruiters" value={data?.activeRecruiters || 0} />
        <Stat icon={<BriefcaseBusiness />} label="Open jobs" value={data?.openJobs?.length || 0} />
        <Stat icon={<CheckCircle2 />} label="Applications" value={applications.length} />
        <Stat icon={<Sparkles />} label="Recommended" value={data?.recommendedJobs?.length || 0} />
      </div>
      <section className="dashboard-grid">
        <ChartPanel title="Job Match View">
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={jobMatchData} dataKey="value" nameKey="name" innerRadius={58} outerRadius={88} paddingAngle={4}>
                {jobMatchData.map((entry, index) => (
                  <Cell key={entry.name} fill={index === 0 ? "#0f766e" : "#94a3b8"} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </ChartPanel>
        <ChartPanel title="Application Status">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={applicationStatusData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="value" fill="#2563eb" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartPanel>
        <LiveIllustration variant="student" title="Resume Match Engine" text="Animated matching flow from skills to open jobs." />
      </section>
      <section className="panel">
        <div className="panel-title-row">
          <h3>Recommended Jobs</h3>
          {!hasResume && <Badge tone="danger">Resume required to apply</Badge>}
        </div>
        <div className="cards-list">
          {(data?.recommendedJobs || []).map(({ job, match }) => (
            <article className="job-card" key={job._id}>
              <div>
                <strong>{job.title}</strong>
                <span>{job.companyName} - {job.location || "Campus/Remote"}</span>
              </div>
              <div className="badges">
                <Badge tone="success">{match.score}% match</Badge>
                <Badge>{match.matchedTerms?.join(", ") || "criteria match"}</Badge>
              </div>
              <p>{job.description}</p>
              <button type="button" className="secondary small" disabled={!hasResume || appliedJobIds.has(job._id)} onClick={() => apply(job._id)}>
                {appliedJobIds.has(job._id) ? "Applied" : hasResume ? "Apply now" : "Upload resume first"}
              </button>
            </article>
          ))}
          {!data?.recommendedJobs?.length && <EmptyState text="No recommended jobs yet. Upload your resume and add skills to improve matches." />}
        </div>
      </section>
    </>
  );

  const jobsView = (
    <section className="panel">
      <h3>Open Jobs</h3>
      {!hasResume && <div className="notice-card">Upload and save your resume from the Profile page before applying. This rule is enforced in the app and on the server.</div>}
      <div className="cards-list">
        {(data?.openJobs || []).map((job) => {
          const recruiterOpen = job.recruiter?.recruiterProfile?.isLive && job.recruiter?.recruiterProfile?.openForJobs;
          const applied = appliedJobIds.has(job._id);
          return (
            <article className="job-card" key={job._id}>
              <div>
                <strong>{job.title}</strong>
                <span>{job.companyName} - {job.location || "Campus/Remote"}</span>
              </div>
              <div className="badges">
                <Badge tone={recruiterOpen ? "success" : "danger"}>{recruiterOpen ? "Recruiter live" : "Recruiter closed"}</Badge>
                <Badge>{job.jobType}</Badge>
                {job.minCgpa && <Badge>Min CGPA {job.minCgpa}</Badge>}
              </div>
              <p>{job.description}</p>
              <button type="button" className="secondary small" disabled={!hasResume || !recruiterOpen || applied} onClick={() => apply(job._id)}>
                {applied ? "Applied" : hasResume ? "Apply now" : "Upload resume first"}
              </button>
            </article>
          );
        })}
        {!data?.openJobs?.length && <EmptyState text="No open jobs are available right now." />}
      </div>
    </section>
  );

  const notificationsView = (
    <section className="panel">
      <h3>Notifications</h3>
      <div className="cards-list">
        {(data?.notifications || []).map((notification) => (
          <NotificationCard key={notification._id} notification={notification} />
        ))}
        {(data?.recommendedJobs || []).map(({ job, match }) => (
          <article className="notification-card" key={job._id}>
            <Badge tone="success">Job match</Badge>
            <strong>{job.title} at {job.companyName}</strong>
            <span>Your profile matches this job with a {match.score}% score.</span>
          </article>
        ))}
        {applications.map((application) => (
          <article className="notification-card" key={application._id}>
            <Badge tone={application.status === "shortlisted" || application.status === "selected" ? "success" : "neutral"}>
              {application.status}
            </Badge>
            <strong>{application.job?.title}</strong>
            <span>Application status at {application.recruiter?.recruiterProfile?.companyName || application.job?.companyName}</span>
          </article>
        ))}
        {!data?.notifications?.length && !data?.recommendedJobs?.length && !applications.length && <EmptyState text="No notifications yet. Matching jobs and status updates will appear here." />}
      </div>
    </section>
  );

  const profileView = (
    <form className="panel form-panel profile-panel" onSubmit={saveProfile}>
      <h3>Student Profile</h3>
      <Field label="Phone"><input value={profile.phone} onChange={(event) => setProfile({ ...profile, phone: event.target.value })} /></Field>
      <Field label="University / College">
        <select value={profile.college} onChange={(event) => setProfile({ ...profile, college: event.target.value })} required>
          <option value="">Select university or college</option>
          {universities.map((college) => (
            <option key={college} value={college}>{college}</option>
          ))}
        </select>
      </Field>
      <Field label="Stream">
        <select
          value={profile.stream}
          onChange={(event) => {
            const stream = event.target.value;
            setProfile({ ...profile, stream, course: coursesByStream[stream][0] });
          }}
          required
        >
          {Object.keys(coursesByStream).map((stream) => (
            <option key={stream} value={stream}>{streamLabels[stream]}</option>
          ))}
        </select>
      </Field>
      <Field label="Course">
        <select value={profile.course} onChange={(event) => setProfile({ ...profile, course: event.target.value })} required>
          {coursesByStream[profile.stream].map((course) => (
            <option key={course} value={course}>{course}</option>
          ))}
        </select>
      </Field>
      <Field label="Graduation year"><input type="number" value={profile.graduationYear} onChange={(event) => setProfile({ ...profile, graduationYear: event.target.value })} /></Field>
      <Field label="CGPA"><input type="number" step="0.01" value={profile.cgpa} onChange={(event) => setProfile({ ...profile, cgpa: event.target.value })} /></Field>
      <Field label="Skills"><input value={profile.skills} onChange={(event) => setProfile({ ...profile, skills: event.target.value })} placeholder="react, node, mongodb" /></Field>
      {user.studentProfile?.resumeUrl && (
        <a className="secondary small fit-action" href={resumeUrl(user.studentProfile.resumeUrl)} target="_blank" rel="noreferrer">
          View current resume
        </a>
      )}
      <Field label="Resume"><input type="file" accept=".pdf,.doc,.docx" onChange={(event) => setResume(event.target.files[0])} required={!user.studentProfile?.resumeUrl} /></Field>
      <button className="primary"><UploadCloud size={18} /> Save profile</button>
    </form>
  );

  if (activeTab === "jobs") return jobsView;
  if (activeTab === "notifications") return notificationsView;
  if (activeTab === "profile") return profileView;

  return (
    dashboardView
  );
}

function RecruiterDashboard({ user, setUser, data, refresh, activeTab }) {
  const [profile, setProfile] = useState({
    companyName: user.recruiterProfile?.companyName || "",
    designation: user.recruiterProfile?.designation || "",
    isLive: Boolean(user.recruiterProfile?.isLive),
    openForJobs: Boolean(user.recruiterProfile?.openForJobs),
    companyDescription: user.recruiterProfile?.companyDescription || ""
  });
  const [job, setJob] = useState({
    title: "",
    description: "",
    location: "",
    skills: "",
    criteria: "",
    minCgpa: "",
    eligibleCourses: "",
    jobType: "full-time",
    status: "open",
    matchThreshold: 60
  });

  async function saveProfile(event) {
    event.preventDefault();
    const response = await api.put("/recruiters/profile", profile);
    localStorage.setItem("placementUser", JSON.stringify(response.data.user));
    setUser(response.data.user);
    toast.success("Recruiter profile saved");
    refresh();
  }

  async function postJob(event) {
    event.preventDefault();
    await api.post("/jobs", job);
    setJob({ ...job, title: "", description: "", skills: "", criteria: "" });
    toast.success("Job posted and matching students notified");
    refresh();
  }

  async function updateStatus(applicationId, status) {
    await api.patch(`/recruiters/applications/${applicationId}/status`, { status });
    toast.success("Application updated");
    refresh();
  }

  async function toggleJobStatus(item) {
    const status = item.status === "open" ? "closed" : "open";
    await api.patch(`/jobs/${item._id}/status`, { status });
    toast.success(`Job marked ${status}`);
    refresh();
  }

  async function shortlist(applicationId) {
    await updateStatus(applicationId, "shortlisted");
  }

  const rankedApplications = [...(data?.applications || [])].sort((a, b) => {
    const aQualified = isQualified(a) ? 1 : 0;
    const bQualified = isQualified(b) ? 1 : 0;
    return bQualified - aQualified || (b.matchScore || 0) - (a.matchScore || 0);
  });
  const statusData = buildStatusData(data?.applications || []);
  const matchData = [
    { name: "80-100", value: rankedApplications.filter((item) => item.matchScore >= 80).length },
    { name: "60-79", value: rankedApplications.filter((item) => item.matchScore >= 60 && item.matchScore < 80).length },
    { name: "Below 60", value: rankedApplications.filter((item) => item.matchScore < 60).length }
  ];

  const dashboardView = (
    <>
      <div className="stats-grid">
        <Stat icon={<BriefcaseBusiness />} label="Posted jobs" value={data?.jobs?.length || 0} />
        <Stat icon={<ClipboardList />} label="Applications" value={data?.applications?.length || 0} />
        <Stat icon={<CheckCircle2 />} label="Qualified" value={rankedApplications.filter(isQualified).length} />
        <Stat icon={<Building2 />} label="Open jobs" value={(data?.jobs || []).filter((item) => item.status === "open").length} />
      </div>
      <section className="dashboard-grid">
        <ChartPanel title="Candidate Match Scores">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={matchData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="value" fill="#7c3aed" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartPanel>
        <ChartPanel title="Hiring Pipeline">
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={statusData} dataKey="value" nameKey="name" outerRadius={86}>
                {statusData.map((entry, index) => (
                  <Cell key={entry.name} fill={["#0f766e", "#2563eb", "#ef4444", "#f59e0b"][index % 4]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </ChartPanel>
        <LiveIllustration variant="recruiter" title="Shortlist Radar" text="Live candidate screening by skills, CGPA, and course." />
      </section>
      <section className="panel">
        <h3>Top Candidates</h3>
        <div className="cards-list">
          {rankedApplications.slice(0, 5).map((application) => (
            <CandidateCard key={application._id} application={application} onShortlist={shortlist} onStatus={updateStatus} />
          ))}
          {!rankedApplications.length && <EmptyState text="No applications yet. Post a job and applications will appear here." />}
        </div>
      </section>
    </>
  );

  const profileView = (
    <form className="panel form-panel profile-panel" onSubmit={saveProfile}>
      <h3>Recruiter Profile</h3>
      <Field label="Company"><input value={profile.companyName} onChange={(event) => setProfile({ ...profile, companyName: event.target.value })} required /></Field>
      <Field label="Designation"><input value={profile.designation} onChange={(event) => setProfile({ ...profile, designation: event.target.value })} /></Field>
      <label className="check"><input type="checkbox" checked={profile.isLive} onChange={(event) => setProfile({ ...profile, isLive: event.target.checked })} /> Live in portal</label>
      <label className="check"><input type="checkbox" checked={profile.openForJobs} onChange={(event) => setProfile({ ...profile, openForJobs: event.target.checked })} /> Open for jobs</label>
      <Field label="Company description"><textarea value={profile.companyDescription} onChange={(event) => setProfile({ ...profile, companyDescription: event.target.value })} /></Field>
      <button className="primary">Save recruiter profile</button>
    </form>
  );

  const jobsView = (
    <section className="content-grid">
      <form className="panel form-panel" onSubmit={postJob}>
        <h3>Post Job</h3>
        <Field label="Title"><input value={job.title} onChange={(event) => setJob({ ...job, title: event.target.value })} required /></Field>
        <Field label="Description"><textarea value={job.description} onChange={(event) => setJob({ ...job, description: event.target.value })} required /></Field>
        <Field label="Location"><input value={job.location} onChange={(event) => setJob({ ...job, location: event.target.value })} /></Field>
        <Field label="Skills"><input value={job.skills} onChange={(event) => setJob({ ...job, skills: event.target.value })} placeholder="react, node, mongodb" /></Field>
        <Field label="Criteria"><input value={job.criteria} onChange={(event) => setJob({ ...job, criteria: event.target.value })} placeholder="javascript, api, database" /></Field>
        <Field label="Min CGPA"><input type="number" step="0.01" value={job.minCgpa} onChange={(event) => setJob({ ...job, minCgpa: event.target.value })} /></Field>
        <Field label="Eligible courses"><input value={job.eligibleCourses} onChange={(event) => setJob({ ...job, eligibleCourses: event.target.value })} placeholder="btech, mca, bca" /></Field>
        <button className="primary">Post job</button>
      </form>
      <section className="panel">
        <h3>Your Jobs</h3>
        <div className="cards-list">
          {(data?.jobs || []).map((item) => (
            <article className="job-card" key={item._id}>
              <div>
                <strong>{item.title}</strong>
                <span>{item.location || "Campus/Remote"}</span>
              </div>
              <div className="badges">
                <Badge tone={item.status === "open" ? "success" : "danger"}>{item.status}</Badge>
                <Badge>{item.skills?.join(", ") || "skills pending"}</Badge>
              </div>
              <p>{item.description}</p>
              <div className="job-actions">
                <button type="button" className="secondary small" onClick={() => toggleJobStatus(item)}>
                  {item.status === "open" ? "Close job" : "Reopen job"}
                </button>
              </div>
              <JobApplicants
                job={item}
                applications={rankedApplications.filter((application) => application.job?._id === item._id)}
                onShortlist={shortlist}
                onStatus={updateStatus}
              />
            </article>
          ))}
          {!data?.jobs?.length && <EmptyState text="No jobs posted yet." />}
        </div>
      </section>
    </section>
  );

  const applicationsView = (
    <section className="panel">
      <h3>Applications</h3>
      <div className="cards-list">
        {rankedApplications.map((application) => (
          <CandidateCard key={application._id} application={application} onShortlist={shortlist} onStatus={updateStatus} />
        ))}
        {!rankedApplications.length && <EmptyState text="No applications received yet." />}
      </div>
    </section>
  );

  const shortlistView = (
    <section className="panel">
      <h3>Skill and Qualification Shortlist</h3>
      <div className="cards-list">
        {rankedApplications.filter((application) => isQualified(application) || application.status === "shortlisted").map((application) => (
          <CandidateCard key={application._id} application={application} onShortlist={shortlist} onStatus={updateStatus} />
        ))}
        {!rankedApplications.some((application) => isQualified(application) || application.status === "shortlisted") && (
          <EmptyState text="No qualified candidates yet. Candidates appear here when skill match or qualification criteria are satisfied." />
        )}
      </div>
    </section>
  );

  if (activeTab === "profile") return profileView;
  if (activeTab === "jobs") return jobsView;
  if (activeTab === "applications") return applicationsView;
  if (activeTab === "notifications") {
    return (
      <section className="panel">
        <h3>Notifications</h3>
        <div className="cards-list">
          {(data?.notifications || []).map((notification) => (
            <NotificationCard key={notification._id} notification={notification} />
          ))}
          {!data?.notifications?.length && <EmptyState text="No recruiter notifications yet. Blacklist and system updates will appear here." />}
        </div>
      </section>
    );
  }
  if (activeTab === "shortlist") return shortlistView;

  return (
    dashboardView
  );
}

function isQualified(application) {
  const job = application.job || {};
  const student = application.user?.studentProfile || {};
  const cgpaOk = !job.minCgpa || Number(student.cgpa || 0) >= Number(job.minCgpa);
  const courseOk =
    !job.eligibleCourses?.length ||
    job.eligibleCourses
      .map((course) => course.toLowerCase())
      .some((course) => {
        const studentCourse = String(student.course || "").toLowerCase();
        return studentCourse.includes(course) || course.includes(studentCourse);
      });
  const skillOk = Number(application.matchScore || 0) >= Number(job.matchThreshold || 60);

  return skillOk || (cgpaOk && courseOk);
}

function AdminPeopleView({ title, people, onBlacklist, onUnblock }) {
  return (
    <section className="panel">
      <h3>{title}</h3>
      <div className="admin-table">
        {people.map((person) => (
          <article className="admin-row" key={person._id}>
            <div>
              <strong>{person.name}</strong>
              <span>{person.email}</span>
              {person.role === "user" && (
                <span>
                  {person.studentProfile?.college || "College pending"} - {person.studentProfile?.course || "Course pending"}
                </span>
              )}
              {person.role === "recruiter" && (
                <span>
                  {person.recruiterProfile?.companyName || "Company pending"} - {person.recruiterProfile?.openForJobs ? "Open for jobs" : "Not open"}
                </span>
              )}
            </div>
            <BlacklistBadge user={person} />
            <AdminBlacklistActions user={person} onBlacklist={onBlacklist} onUnblock={onUnblock} />
          </article>
        ))}
        {!people.length && <EmptyState text={`No ${title.toLowerCase()} found.`} />}
      </div>
    </section>
  );
}

function AdminJobsView({ jobs, onToggleJob }) {
  return (
    <section className="panel">
      <h3>All Jobs</h3>
      <div className="cards-list">
        {jobs.map((job) => (
          <article className="job-card" key={job._id}>
            <div>
              <strong>{job.title}</strong>
              <span>{job.companyName} - {job.recruiter?.email}</span>
            </div>
            <div className="badges">
              <Badge tone={job.status === "open" ? "success" : "danger"}>{job.status}</Badge>
              <Badge>{job.jobType}</Badge>
              <BlacklistBadge user={job.recruiter} />
            </div>
            <p>{job.description}</p>
            <button type="button" className="secondary small" onClick={() => onToggleJob(job)}>
              Mark {job.status === "open" ? "closed" : "open"}
            </button>
          </article>
        ))}
        {!jobs.length && <EmptyState text="No jobs found." />}
      </div>
    </section>
  );
}

function AdminApplicationsView({ applications }) {
  return (
    <section className="panel">
      <h3>All Applications</h3>
      <div className="cards-list">
        {applications.map((application) => (
          <article className="candidate-card" key={application._id}>
            <div className="candidate-main">
              <div>
                <strong>{application.user?.name}</strong>
                <span>{application.user?.email}</span>
                <span>{application.job?.title} at {application.job?.companyName}</span>
              </div>
              <div className="badges">
                <Badge>{application.status}</Badge>
                <Badge tone="success">{application.matchScore}% match</Badge>
                <BlacklistBadge user={application.user} />
              </div>
            </div>
            <div className="candidate-details">
              <span>Recruiter: {application.recruiter?.email}</span>
              <span>Course: {application.user?.studentProfile?.course || "Not provided"}</span>
              <span>CGPA: {application.user?.studentProfile?.cgpa || "Not provided"}</span>
            </div>
          </article>
        ))}
        {!applications.length && <EmptyState text="No applications found." />}
      </div>
    </section>
  );
}

function BlacklistBadge({ user }) {
  if (!user?.blacklist?.isBlacklisted) {
    return <Badge>Active</Badge>;
  }

  const until = user.blacklist.type === "permanent" ? "Permanent" : `Until ${new Date(user.blacklist.until).toLocaleDateString()}`;
  return <Badge tone="danger">Blacklisted - {until}</Badge>;
}

function AdminBlacklistActions({ user, onBlacklist, onUnblock }) {
  const [duration, setDuration] = useState("7");

  if (user.blacklist?.isBlacklisted) {
    return (
      <button type="button" className="secondary small" onClick={() => onUnblock(user._id)}>
        Remove blacklist
      </button>
    );
  }

  return (
    <div className="blacklist-actions">
      <select value={duration} onChange={(event) => setDuration(event.target.value)}>
        <option value="7">7 days</option>
        <option value="30">30 days</option>
        <option value="90">90 days</option>
        <option value="permanent">Permanent</option>
      </select>
      <button type="button" className="secondary small" onClick={() => onBlacklist(user._id, duration)}>
        Blacklist
      </button>
    </div>
  );
}

function CandidateCard({ application, onShortlist, onStatus }) {
  const student = application.user?.studentProfile || {};
  const job = application.job || {};
  const qualified = isQualified(application);

  return (
    <article className="candidate-card">
      <div className="candidate-main">
        <div>
          <strong>{application.user?.name}</strong>
          <span>{application.user?.email}</span>
          <span>{job.title}</span>
        </div>
        <div className="badges">
          <Badge tone={qualified ? "success" : "danger"}>{qualified ? "Qualified" : "Review"}</Badge>
          <Badge tone="success">{application.matchScore}% skill match</Badge>
          <Badge>{application.status}</Badge>
        </div>
      </div>
      <div className="candidate-details">
        <span>Course: {student.course || "Not provided"}</span>
        <span>CGPA: {student.cgpa || "Not provided"} {job.minCgpa ? `(min ${job.minCgpa})` : ""}</span>
        <span>Skills: {student.skills?.join(", ") || "Not provided"}</span>
      </div>
      <div className="candidate-actions">
        {student.resumeUrl && (
          <a className="secondary small" href={resumeUrl(student.resumeUrl)} target="_blank" rel="noreferrer">
            View resume
          </a>
        )}
        <button type="button" className="primary small" disabled={application.status === "shortlisted"} onClick={() => onShortlist(application._id)}>
          {application.status === "shortlisted" ? "Shortlisted" : "Shortlist"}
        </button>
        <select value={application.status} onChange={(event) => onStatus(application._id, event.target.value)}>
          <option value="applied">Applied</option>
          <option value="shortlisted">Shortlisted</option>
          <option value="rejected">Rejected</option>
          <option value="selected">Selected</option>
        </select>
      </div>
    </article>
  );
}

function JobApplicants({ job, applications, onShortlist, onStatus }) {
  return (
    <section className="job-applicants">
      <div className="job-applicants-header">
        <strong>Applicants for this job</strong>
        <Badge>{applications.length} applied</Badge>
      </div>
      <div className="cards-list">
        {applications.map((application) => (
          <CandidateCard
            key={application._id}
            application={application}
            onShortlist={onShortlist}
            onStatus={onStatus}
          />
        ))}
        {!applications.length && <EmptyState text={`No students have applied for ${job.title} yet.`} />}
      </div>
    </section>
  );
}

function ThemeSwitcher({ theme, setTheme, floating = false }) {
  const themes = [
    { id: "aura", label: "Aura", icon: <Sparkles size={15} /> },
    { id: "midnight", label: "Midnight", icon: <Moon size={15} /> },
    { id: "daylight", label: "Daylight", icon: <Sun size={15} /> }
  ];

  return (
    <div className={`theme-switcher ${floating ? "floating" : ""}`}>
      {themes.map((item) => (
        <button
          key={item.id}
          type="button"
          title={`${item.label} theme`}
          className={theme === item.id ? "active" : ""}
          onClick={() => setTheme(item.id)}
        >
          {item.icon}
          <span>{item.label}</span>
        </button>
      ))}
    </div>
  );
}

function RoleCard({ active, icon, title, text, onClick }) {
  return (
    <button type="button" className={`role-card ${active ? "active" : ""}`} onClick={onClick}>
      {icon}
      <strong>{title}</strong>
      <span>{text}</span>
    </button>
  );
}

function NotificationCard({ notification }) {
  const tone =
    notification.type === "blacklist" || notification.title?.toLowerCase().includes("rejected")
      ? "danger"
      : notification.title?.toLowerCase().includes("selected") ||
          notification.title?.toLowerCase().includes("shortlisted") ||
          notification.type === "unblacklist"
        ? "success"
        : "neutral";

  return (
    <article className="notification-card">
      <Badge tone={tone}>{notification.type?.replace("_", " ") || "notification"}</Badge>
      <strong>{notification.title}</strong>
      <span>{notification.message}</span>
      <small>{new Date(notification.createdAt).toLocaleString()}</small>
    </article>
  );
}

function RoleAbout({ details }) {
  return (
    <motion.section
      key={details.title}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
      className="role-about"
    >
      <span className="eyebrow">{details.title} role</span>
      <h2>{details.subtitle}</h2>
      <ul>
        {details.points.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
    </motion.section>
  );
}

function Field({ label, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}

function Stat({ icon, label, value, onClick }) {
  const Element = onClick ? "button" : "article";
  return (
    <Element className={`stat-card ${onClick ? "clickable" : ""}`} onClick={onClick}>
      {icon}
      <div>
        <strong>{value}</strong>
        <span>{label}</span>
      </div>
    </Element>
  );
}

function Badge({ children, tone = "neutral" }) {
  return <span className={`badge ${tone}`}>{children}</span>;
}

function ChartPanel({ title, children }) {
  return (
    <article className="chart-panel">
      <h3>{title}</h3>
      {children}
    </article>
  );
}

function LiveIllustration({ variant, title, text }) {
  return (
    <article className={`live-illustration ${variant}`}>
      <div className="orbit-scene">
        <span className="orbit-dot one" />
        <span className="orbit-dot two" />
        <span className="orbit-dot three" />
        <div className="pulse-core">
          {variant === "admin" && <ShieldCheck size={34} />}
          {variant === "student" && <GraduationCap size={34} />}
          {variant === "recruiter" && <Building2 size={34} />}
        </div>
      </div>
      <div>
        <h3>{title}</h3>
        <p>{text}</p>
      </div>
    </article>
  );
}

function buildStatusData(applications = []) {
  const statuses = ["applied", "shortlisted", "selected", "rejected"];
  return statuses.map((status) => ({
    name: status,
    value: applications.filter((application) => application.status === status).length
  }));
}

function EmptyState({ text }) {
  return <div className="empty-state">{text}</div>;
}
