/* StoneIAM course content. Original lesson text; sources are cited as further reading. */
window.IAM = (function () {
  const S = [];

  /* ------------------------------------------------------------------ */
  /* STAGE 1                                                              */
  /* ------------------------------------------------------------------ */
  S.push({
    id: "s1",
    n: 1,
    title: "Core Foundations",
    tagline: "Who are you, what may you do, and how does that change over time?",
    role: "IAM Trainee",
    outcomes: [
      "Explain authentication, authorization and accountability in plain words",
      "Design a role model that respects least privilege and segregation of duties",
      "Walk a joiner, a mover and a leaver through their full access lifecycle",
      "Read and write directory objects in Active Directory, LDAP and Entra ID",
      "Automate a bulk onboarding job with PowerShell or Python"
    ],
    lessons: [
      {
        id: "s1-l1", min: 25, title: "What IAM actually is",
        summary: "Identities, accounts, credentials and entitlements, and why attackers go after them first.",
        body: `
<p>Identity and Access Management is the discipline of making sure <strong>the right identity</strong> gets <strong>the right access</strong> to <strong>the right resource</strong>, for <strong>the right reason</strong>, for <strong>the right length of time</strong>, and that you can prove it afterwards.</p>
<h3>Four words you must keep apart</h3>
<ul>
<li><strong>Identity</strong> is the real-world subject: a person, a device, a workload or an AI agent. One person has one identity.</li>
<li><strong>Account</strong> is that identity's footprint inside one system. Ava has one identity but maybe twelve accounts: AD, Entra ID, Salesforce, the EHR, a Linux box.</li>
<li><strong>Credential</strong> is what proves control of the account: a password, a passkey, a certificate, a client secret.</li>
<li><strong>Entitlement</strong> (or permission) is a specific thing the account may do: "approve invoices up to 10,000", "read the HR share".</li>
</ul>
<h3>The IAAA chain</h3>
<p>Every access decision walks the same chain:</p>
<ol>
<li><strong>Identification</strong>: the subject claims an identity ("I am ava.patel").</li>
<li><strong>Authentication</strong>: the subject proves the claim (password plus passkey).</li>
<li><strong>Authorization</strong>: the system decides what that proven identity may do.</li>
<li><strong>Accountability</strong>: the system records what happened so it can be audited.</li>
</ol>
<p>If any link is weak the chain fails. Shared accounts break accountability. Weak MFA breaks authentication. Role sprawl breaks authorization.</p>
<h3>Why it matters so much</h3>
<p>Most modern intrusions do not "hack in", they <em>log in</em>: phished passwords, stolen session tokens, leaked API keys, over-privileged service accounts. That is why identity is now called the security perimeter. An IAM team that removes standing privilege and catches leavers quickly shuts down entire attack paths.</p>
<h3>The four pillars you will learn in this course</h3>
<div class="pillars"><span>Access management<br><small>login, SSO, MFA</small></span><span>Identity governance<br><small>lifecycle, reviews, audit</small></span><span>Privileged access<br><small>admins, secrets, sessions</small></span><span>Directories &amp; cloud<br><small>AD, Entra, AWS, GCP</small></span></div>
`,
        keypoints: ["One identity, many accounts", "IAAA: identify, authenticate, authorize, account", "Attackers log in rather than break in"],
        quiz: [
          { q: "Ava has a single corporate identity but logs in to AD, Salesforce and the EHR. Each of those is best called…", o: ["A credential", "An account", "An entitlement", "A role"], a: 1, why: "An account is the identity's representation inside one specific system." },
          { q: "A team shares one login 'frontdesk' for the patient system. Which IAAA step is broken first?", o: ["Identification", "Authorization", "Accountability", "Encryption"], a: 2, why: "You can no longer tie an action to one person, so accountability (auditing) fails." },
          { q: "Which statement best describes most identity-driven breaches today?", o: ["They exploit zero-day memory bugs", "Attackers log in with stolen or abused credentials", "They require physical access", "They only target databases"], a: 1, why: "Phished credentials, token theft and over-privileged accounts dominate." }
        ],
        cards: [
          { f: "Identity vs account", b: "Identity = the real subject (person, device, workload). Account = its representation in one system." },
          { f: "Entitlement", b: "A specific permission an account holds, e.g. 'approve invoices' or 'read HR share'." },
          { f: "IAAA", b: "Identification, Authentication, Authorization, Accountability (audit)." },
          { f: "Why is identity 'the new perimeter'?", b: "Users, apps and data live outside the network, so the login and the token are the control point." }
        ]
      },
      {
        id: "s1-l2", min: 25, title: "Authentication vs authorization",
        summary: "Proving who you are is a different problem from deciding what you may do.",
        body: `
<p><strong>Authentication (AuthN)</strong> answers <em>"Are you really who you claim to be?"</em> <strong>Authorization (AuthZ)</strong> answers <em>"Now that I know who you are, are you allowed to do this?"</em> Mixing them up is the root of many design mistakes.</p>
<h3>Authentication factors</h3>
<table><tr><th>Factor</th><th>Examples</th><th>Weakness</th></tr>
<tr><td>Something you know</td><td>Password, PIN</td><td>Phishable, guessable, reused</td></tr>
<tr><td>Something you have</td><td>Phone app, security key, smart card</td><td>Can be lost; some are phishable</td></tr>
<tr><td>Something you are</td><td>Fingerprint, face</td><td>Usually unlocks a local key; can't be changed</td></tr></table>
<p><strong>MFA</strong> means factors from <em>different</em> categories. A password plus a security question is still one factor (two things you know).</p>
<h3>What authentication produces</h3>
<p>A successful login rarely re-checks your password on every click. It produces a <strong>session</strong> (a cookie) or a <strong>token</strong> (for example a JWT). From then on the token stands in for you, which is why stealing tokens is as good as stealing passwords.</p>
<h3>How authorization is decided</h3>
<p>In mature systems the decision is split into two parts:</p>
<ul>
<li><strong>PEP, Policy Enforcement Point</strong>: the gate that intercepts the request (an API gateway, an app's middleware).</li>
<li><strong>PDP, Policy Decision Point</strong>: the brain that evaluates policy and answers permit or deny.</li>
</ul>
<p>You will meet PDP and PEP again in Zero Trust (Stage 3) and they are the same idea at a bigger scale.</p>
<div class="callout">Rule of thumb: <strong>401 Unauthorized</strong> in HTTP actually means "not authenticated". <strong>403 Forbidden</strong> means "authenticated, but not authorized".</div>
`,
        keypoints: ["AuthN = prove identity, AuthZ = decide access", "MFA needs different factor categories", "Sessions and tokens stand in for you after login", "PEP enforces, PDP decides"],
        quiz: [
          { q: "Password + security question is…", o: ["Two-factor authentication", "Single-factor authentication", "Passwordless", "Adaptive authentication"], a: 1, why: "Both are 'something you know', so it is one factor category." },
          { q: "An API returns HTTP 403 to a logged-in user. What does that tell you?", o: ["The token is missing", "The user is authenticated but not allowed", "The password expired", "The server is down"], a: 1, why: "403 is an authorization failure; 401 is an authentication failure." },
          { q: "Which component evaluates policy and returns permit/deny?", o: ["PEP", "IdP", "PDP", "SP"], a: 2, why: "The Policy Decision Point decides; the Enforcement Point applies the decision." }
        ],
        cards: [
          { f: "AuthN vs AuthZ", b: "AuthN proves who you are. AuthZ decides what you may do." },
          { f: "Three factor categories", b: "Something you know, something you have, something you are." },
          { f: "HTTP 401 vs 403", b: "401 = not authenticated. 403 = authenticated but forbidden." },
          { f: "PEP vs PDP", b: "Policy Enforcement Point intercepts the request; Policy Decision Point evaluates policy." }
        ]
      },
      {
        id: "s1-l3", min: 30, title: "Access control models",
        summary: "DAC, MAC, RBAC, ABAC and ReBAC, and when each one fits.",
        body: `
<p>An access control model is the rulebook for how permissions are expressed. You will meet all five in the real world, often inside the same company.</p>
<h3>DAC: Discretionary</h3>
<p>The owner of a resource decides who gets access. Windows file shares and Google Drive sharing are DAC. Flexible, but access spreads in ways no one can audit.</p>
<h3>MAC: Mandatory</h3>
<p>A central authority labels subjects and objects (Confidential, Secret) and the system enforces the rules. Owners cannot override. Common in military and SELinux.</p>
<h3>RBAC: Role-Based</h3>
<p>Permissions are bundled into <strong>roles</strong> that map to job functions ("Nurse", "AP Clerk"). Users get roles; roles carry permissions. It is the backbone of enterprise IAM because roles are easy to review.</p>
<p>Its failure mode is <strong>role explosion</strong>: "Nurse-Ward3-NightShift-Trainee" style roles multiply until nobody understands them. Keep roles coarse and use attributes for the fine detail.</p>
<h3>ABAC: Attribute-Based</h3>
<p>Decisions use attributes of the user, the resource, the action and the context: <code>allow if user.department == resource.department and device.compliant and time in business hours</code>. Very expressive and great for cloud policies, but harder to review.</p>
<h3>ReBAC: Relationship-Based</h3>
<p>Access follows relationships in a graph: "Ava can view this document because she is a member of the team that owns the folder that contains it". Google's Zanzibar paper popularised it; tools like OpenFGA implement it.</p>
<h3>Choosing</h3>
<table><tr><th>Need</th><th>Good fit</th></tr>
<tr><td>Job-function access across the company</td><td>RBAC</td></tr>
<tr><td>Context like location, device, data label</td><td>ABAC (often layered on RBAC)</td></tr>
<tr><td>Collaborative apps with sharing</td><td>ReBAC</td></tr>
<tr><td>Classified data with strict labels</td><td>MAC</td></tr></table>
`,
        keypoints: ["RBAC = roles mirror job functions", "Role explosion is RBAC's main failure", "ABAC adds context; ReBAC follows relationships"],
        quiz: [
          { q: "A policy reads 'allow if user.dept equals file.dept and device is compliant'. Which model?", o: ["DAC", "RBAC", "ABAC", "MAC"], a: 2, why: "It evaluates attributes of user, resource and context." },
          { q: "What is 'role explosion'?", o: ["Roles being deleted by mistake", "Too many narrowly defined roles to manage", "A privilege escalation exploit", "A role with every permission"], a: 1, why: "Over-specific roles multiply until the model becomes unmanageable." },
          { q: "A user shares a Google Doc with a colleague. That is an example of…", o: ["DAC", "MAC", "RBAC", "PAM"], a: 0, why: "The owner decides access at their discretion." }
        ],
        cards: [
          { f: "RBAC", b: "Users get roles; roles bundle permissions that mirror job functions." },
          { f: "ABAC", b: "Decisions on attributes of user, resource, action and context." },
          { f: "ReBAC", b: "Access follows relationships in a graph (owner of folder → can view doc). Zanzibar, OpenFGA." },
          { f: "Role explosion", b: "Too many hyper-specific roles. Fix: coarse roles plus attributes." }
        ]
      },
      {
        id: "s1-l4", min: 25, title: "Least privilege and segregation of duties",
        summary: "Give only what is needed, only when needed, and never let one person control a whole risky process.",
        body: `
<h3>Least privilege</h3>
<p>Every identity gets the minimum access needed for its job, and nothing else. It limits the <strong>blast radius</strong>: when an account is compromised, the attacker inherits only that small set of rights.</p>
<p>Least privilege has a time dimension too. <strong>Just-in-time (JIT)</strong> access grants elevated rights for a short window, with approval, and removes them automatically. <strong>Zero standing privilege</strong> is the goal where no account holds admin rights by default.</p>
<h3>Need to know</h3>
<p>A close cousin: even with the right clearance or role, you only see the data your task needs. A nurse sees their ward's patients, not the whole hospital.</p>
<h3>Segregation (separation) of duties, SoD</h3>
<p>No single person should be able to complete a sensitive process end to end. Classic <strong>toxic combinations</strong>:</p>
<ul>
<li>Create a vendor <em>and</em> approve payments to vendors</li>
<li>Write code <em>and</em> deploy it to production without review</li>
<li>Request access <em>and</em> approve your own request</li>
<li>Administer the audit log <em>and</em> be audited by it</li>
</ul>
<p>SoD is enforced two ways: <strong>preventive</strong> (the IGA tool blocks the request) and <strong>detective</strong> (reports find existing conflicts during reviews). When a conflict must exist, document a <strong>mitigating control</strong> such as a second approver or a monthly review.</p>
<h3>Privilege creep</h3>
<p>People change jobs and keep old access. After a few moves they hold a pile of rights that no single role justifies. Mover processes and access reviews are the cure.</p>
`,
        keypoints: ["Least privilege shrinks blast radius", "JIT and zero standing privilege add time limits", "SoD splits sensitive processes", "Privilege creep comes from movers"],
        quiz: [
          { q: "Which pair is a classic SoD conflict?", o: ["Read email + send email", "Create vendor + approve vendor payments", "View calendar + book meeting room", "Reset own password + enrol MFA"], a: 1, why: "One person could create a fake vendor and pay it." },
          { q: "Granting admin rights for 2 hours after approval, then auto-removing them, is…", o: ["Birthright access", "Just-in-time access", "Role mining", "Federation"], a: 1, why: "JIT elevation is time-bound and approved." },
          { q: "An engineer moved teams three times and still has rights from each team. This is…", o: ["Privilege creep", "Least privilege", "Need to know", "MAC"], a: 0, why: "Access accumulates across moves without being removed." }
        ],
        cards: [
          { f: "Least privilege", b: "Minimum access for the job, nothing more. Limits blast radius." },
          { f: "Zero standing privilege", b: "No account keeps admin rights by default; elevation is JIT." },
          { f: "Toxic combination", b: "Two entitlements that together allow fraud or abuse (create vendor + approve payment)." },
          { f: "Mitigating control", b: "Compensating safeguard when an SoD conflict must exist, e.g. second approver." }
        ]
      },
      {
        id: "s1-l5", min: 30, title: "The identity lifecycle: Joiner, Mover, Leaver",
        summary: "How access is created, changed and removed, and where it usually goes wrong.",
        body: `
<p>Identities have a life: hired, promoted, transferred, on leave, terminated, sometimes rehired. IAM automates access at each step. The industry shorthand is <strong>JML</strong>.</p>
<h3>Authoritative source</h3>
<p>The lifecycle should be driven by a <strong>source of truth</strong>, usually the HR system (Workday, SAP SuccessFactors, BambooHR). When HR records a hire, the IAM platform reacts. When IT creates accounts by hand from emails, errors and orphans follow.</p>
<h3>Joiner</h3>
<ul><li>HR creates the worker record with start date, department, manager, job code.</li>
<li>IAM creates the core identity and <strong>birthright access</strong>: the accounts and groups everyone in that job gets on day one (email, HR portal, department share).</li>
<li>Anything extra goes through an <strong>access request</strong> with approval.</li></ul>
<h3>Mover</h3>
<ul><li>A job, department or manager change triggers recalculation.</li>
<li>New birthright access is added; old access that no longer fits is <strong>removed</strong> (often after a short grace period).</li>
<li>Movers are where privilege creep is born, so this step deserves the most testing.</li></ul>
<h3>Leaver</h3>
<ul><li>On termination: disable sign-in, revoke sessions and tokens, remove group memberships, transfer mailbox and files, rotate any shared secrets the person knew.</li>
<li>For hostile exits, IT must act <em>at</em> the termination meeting, not the next morning.</li>
<li>Accounts are usually disabled first and deleted after a retention period.</li></ul>
<h3>Provisioning and SCIM</h3>
<p><strong>Provisioning</strong> creates and updates accounts in target apps; <strong>deprovisioning</strong> removes them. <strong>SCIM</strong> (System for Cross-domain Identity Management) is the standard REST API for this: <code>POST /Users</code>, <code>PATCH /Users/{id}</code> with <code>active: false</code>, <code>/Groups</code>. Entra ID, Okta and most SaaS apps speak SCIM.</p>
<h3>Orphan and dormant accounts</h3>
<p>An <strong>orphan account</strong> has no living owner (the person left, the account stayed). A <strong>dormant account</strong> belongs to someone but has not been used in months. Both are prime attacker targets and are top findings in audits.</p>
`,
        keypoints: ["HR is the authoritative source", "Birthright access on day one; requests for the rest", "Movers cause privilege creep", "Leavers: disable, revoke sessions, remove access", "SCIM is the provisioning standard"],
        quiz: [
          { q: "What should normally trigger a joiner workflow?", o: ["An email from the manager", "A new record in the HR system", "The user's first login", "A helpdesk ticket"], a: 1, why: "HR is the authoritative source; workflows should react to it." },
          { q: "An account belonging to an employee who left 8 months ago is still enabled. It is…", o: ["A service account", "An orphan account", "A birthright account", "A break-glass account"], a: 1, why: "No current owner exists, so it is orphaned." },
          { q: "In SCIM, how is a user typically deactivated?", o: ["DELETE /Groups", "PATCH the user with active: false", "POST /Logout", "Change the password"], a: 1, why: "Setting active to false is the standard soft deprovision." }
        ],
        cards: [
          { f: "JML", b: "Joiner, Mover, Leaver: the three lifecycle events IAM automates." },
          { f: "Birthright access", b: "Access every person in a given job gets automatically on day one." },
          { f: "SCIM", b: "System for Cross-domain Identity Management: standard REST API for provisioning (/Users, /Groups)." },
          { f: "Orphan vs dormant account", b: "Orphan: no current owner. Dormant: owned but unused for a long period." },
          { f: "Leaver checklist", b: "Disable sign-in, revoke sessions/tokens, remove groups, transfer data, rotate known secrets." }
        ]
      },
      {
        id: "s1-l6", min: 40, title: "Directories: Active Directory, LDAP and Entra ID",
        summary: "Where identities live, how they are organised, and how apps query them.",
        body: `
<p>A <strong>directory</strong> is a database optimised for reading identity data: users, groups, devices and their attributes. Nearly every IAM job touches one daily.</p>
<h3>Active Directory Domain Services (AD DS)</h3>
<ul>
<li><strong>Forest → domain → OU</strong>: a forest is the security boundary; domains hold objects; Organizational Units group objects for delegation and Group Policy.</li>
<li><strong>Domain controllers</strong> host the database and answer logins using <strong>Kerberos</strong> (tickets from the KDC) and, for legacy apps, NTLM.</li>
<li><strong>Groups</strong>: <em>security</em> groups grant access; <em>distribution</em> groups only send mail. Scopes: domain local, global, universal.</li>
<li><strong>AGDLP</strong>: put <u>A</u>ccounts in <u>G</u>lobal groups, Global groups in <u>D</u>omain <u>L</u>ocal groups, grant <u>P</u>ermissions to Domain Local groups. It keeps permissions tidy across domains.</li>
<li>Privileged groups to watch: Domain Admins, Enterprise Admins, Administrators, Schema Admins, Account Operators.</li>
</ul>
<h3>LDAP</h3>
<p>LDAP is the protocol used to read and write directories (AD, OpenLDAP, 389-DS). Every entry has a <strong>Distinguished Name</strong>:</p>
<pre>CN=Ava Patel,OU=Nursing,OU=Staff,DC=lumen,DC=local</pre>
<ul>
<li><code>CN</code> common name, <code>OU</code> organizational unit, <code>DC</code> domain component. The left-most part is the <strong>RDN</strong>.</li>
<li>Operations: <strong>bind</strong> (authenticate), <strong>search</strong>, add, modify, delete.</li>
<li>Filters use prefix notation: <code>(&amp;(objectClass=user)(department=Nursing)(!(userAccountControl:1.2.840.113556.1.4.803:=2)))</code> finds enabled Nursing users.</li>
<li>Ports: 389 for LDAP (use StartTLS), 636 for LDAPS. Plain-text simple binds on 389 leak passwords.</li>
</ul>
<h3>Microsoft Entra ID (formerly Azure AD)</h3>
<p>Entra ID is a cloud identity platform, <em>not</em> AD in the cloud. It has no OUs, no Group Policy, and apps talk to it over modern protocols (OIDC, OAuth, SAML) and the <strong>Microsoft Graph</strong> API instead of LDAP and Kerberos.</p>
<ul>
<li>Objects: users, groups (assigned or <strong>dynamic</strong> by rule), devices, app registrations, enterprise apps (service principals).</li>
<li><strong>Hybrid identity</strong>: Entra Connect Sync or Entra Cloud Sync copies users from on-prem AD. Sign-in can use password hash sync, pass-through authentication or federation.</li>
<li>Roles like Global Administrator, User Administrator and Helpdesk Administrator are Entra <em>directory</em> roles, separate from Azure resource RBAC.</li>
</ul>
`,
        keypoints: ["Forest > domain > OU", "AGDLP keeps AD permissions sane", "DN = CN, OU, DC path", "Use LDAPS/StartTLS", "Entra ID is cloud-native, not AD in the cloud"],
        quiz: [
          { q: "In the DN CN=Ava Patel,OU=Nursing,DC=lumen,DC=local, what is the RDN?", o: ["DC=local", "OU=Nursing", "CN=Ava Patel", "The whole string"], a: 2, why: "The Relative Distinguished Name is the left-most component." },
          { q: "Which statement about Entra ID is true?", o: ["It uses OUs and Group Policy", "Apps mainly connect with LDAP", "It is a cloud identity platform using OIDC/SAML and Graph", "It replaces Kerberos inside on-prem domains"], a: 2, why: "Entra ID is not a hosted AD; it uses modern protocols and Graph." },
          { q: "According to AGDLP, permissions on a file share should be granted to…", o: ["Individual user accounts", "Global groups", "Domain local groups", "Distribution groups"], a: 2, why: "Permissions go to domain local groups, which contain global groups of accounts." }
        ],
        cards: [
          { f: "AGDLP", b: "Accounts → Global groups → Domain Local groups → Permissions." },
          { f: "LDAP ports", b: "389 (LDAP, upgrade with StartTLS) and 636 (LDAPS)." },
          { f: "Distinguished Name parts", b: "CN = common name, OU = organizational unit, DC = domain component." },
          { f: "Entra Connect / Cloud Sync", b: "Synchronise on-prem AD users and groups into Entra ID for hybrid identity." },
          { f: "Security vs distribution group", b: "Security groups grant access; distribution groups are only for email." }
        ]
      },
      {
        id: "s1-l7", min: 40, title: "Scripting for IAM: PowerShell and Python",
        summary: "Automate the boring 80% of identity admin and make it repeatable.",
        body: `
<p>IAM teams that script move faster and make fewer mistakes. You do not need to be a developer; you need to read a CSV, loop, call an API and log what happened.</p>
<h3>PowerShell for Active Directory</h3>
<pre>Import-Module ActiveDirectory
Import-Csv .\\joiners.csv | ForEach-Object {
  $sam = ($_.First.Substring(0,1) + $_.Last).ToLower()
  New-ADUser -Name "$($_.First) $($_.Last)" -SamAccountName $sam \`
    -GivenName $_.First -Surname $_.Last -Department $_.Dept \`
    -Path "OU=$($_.Dept),OU=Staff,DC=lumen,DC=local" \`
    -AccountPassword (Read-Host -AsSecureString "Temp pw") -Enabled $true \`
    -ChangePasswordAtLogon $true
  Add-ADGroupMember -Identity "GG-$($_.Dept)" -Members $sam
  "$(Get-Date -f s) created $sam" | Out-File -Append .\\jml.log
}</pre>
<p>Useful cmdlets: <code>Get-ADUser -Filter</code>, <code>Search-ADAccount -AccountInactive -TimeSpan 90.00:00:00</code>, <code>Disable-ADAccount</code>, <code>Get-ADGroupMember -Recursive</code>.</p>
<h3>PowerShell for Entra ID (Microsoft Graph)</h3>
<pre>Connect-MgGraph -Scopes "User.ReadWrite.All","Group.ReadWrite.All"
Get-MgUser -Filter "department eq 'Nursing'" -All |
  Select-Object DisplayName, UserPrincipalName, AccountEnabled</pre>
<p>The older AzureAD and MSOnline modules are retired; use the Microsoft Graph PowerShell SDK.</p>
<h3>Python with ldap3</h3>
<pre>from ldap3 import Server, Connection, ALL
srv = Server("ldaps://dc01.lumen.local", get_info=ALL)
conn = Connection(srv, user="svc-reader@lumen.local", password=PW, auto_bind=True)
conn.search("OU=Staff,DC=lumen,DC=local",
            "(&amp;(objectClass=user)(department=Nursing))",
            attributes=["sAMAccountName", "lastLogonTimestamp"])
for e in conn.entries:
    print(e.sAMAccountName, e.lastLogonTimestamp)</pre>
<h3>Habits that make scripts production-safe</h3>
<ul><li><strong>Dry run first</strong>: add a <code>-WhatIf</code> switch or a <code>--dry-run</code> flag.</li>
<li><strong>Never hard-code secrets</strong>: read from a vault or environment, and use a least-privileged service account.</li>
<li><strong>Log every change</strong> with timestamp, actor and target. That log is audit evidence.</li>
<li><strong>Be idempotent</strong>: running the script twice should not create duplicates.</li></ul>
`,
        keypoints: ["CSV → loop → API → log", "Graph PowerShell SDK replaces AzureAD/MSOnline", "ldap3 for Python LDAP", "Dry-run, no secrets in code, log, idempotent"],
        quiz: [
          { q: "Which module should you use today to manage Entra ID from PowerShell?", o: ["MSOnline", "AzureAD", "Microsoft Graph PowerShell SDK", "ActiveDirectory"], a: 2, why: "MSOnline and AzureAD are retired; Graph PowerShell is current." },
          { q: "Why should an IAM script be idempotent?", o: ["So it runs faster", "So re-running it does not create duplicates or errors", "So it needs no permissions", "So it can skip logging"], a: 1, why: "Re-runs happen; idempotent scripts converge on the same result." },
          { q: "Which cmdlet finds accounts with no logon in 90 days?", o: ["Get-ADGroupMember", "Search-ADAccount -AccountInactive", "New-ADUser", "Connect-MgGraph"], a: 1, why: "Search-ADAccount with -AccountInactive and a TimeSpan finds dormant accounts." }
        ],
        cards: [
          { f: "Search-ADAccount -AccountInactive", b: "Finds AD accounts with no logon in a given TimeSpan (dormant account hunting)." },
          { f: "Connect-MgGraph -Scopes", b: "Signs in to Microsoft Graph PowerShell with only the delegated scopes you request." },
          { f: "Four habits of a safe IAM script", b: "Dry-run mode, no hard-coded secrets, log every change, idempotent." },
          { f: "ldap3", b: "Pure-Python LDAP client library: Server, Connection, search, modify." }
        ]
      }
    ],
    assignment: {
      id: "s1-asg", min: 90, title: "Design access for Lumen Clinic",
      brief: "Lumen Clinic is a fictional 60-person outpatient clinic with Nursing, Front Desk, Finance, HR and IT teams. They have AD on-prem, Entra ID for Microsoft 365, an EHR system and an ERP for finance. Today accounts are created from manager emails and nobody removes anything.",
      steps: [
        "List 5 to 7 business roles for the clinic and the birthright access each role gets (systems and groups).",
        "Write at least 3 SoD rules (toxic pairs) and the mitigating control if one must be allowed.",
        "Draw the Joiner, Mover and Leaver flows from the HR system to each target. Mark what is automated and what needs approval.",
        "Define the leaver SLA: what must happen within 1 hour, 24 hours and 30 days.",
        "Write one paragraph explaining how your design applies least privilege."
      ],
      deliverables: ["Role matrix (role × system/group)", "SoD rule table", "JML flow diagram", "Leaver SLA table", "Least-privilege paragraph"],
      reflectPrompt: "Paste or summarise your role matrix and the hardest design decision you made."
    },
    capstone: {
      id: "s1-cap", min: 300, title: "Home lab: an automated identity lifecycle",
      brief: "Build a working mini identity environment and automate Joiner, Mover and Leaver end to end. This becomes the first project in your portfolio.",
      milestones: [
        "Stand up a directory: Windows Server evaluation VM with AD DS, or OpenLDAP / Samba AD in Docker.",
        "Create an OU structure (Staff/Nursing, Staff/Finance, Staff/IT, Disabled) and global groups per department.",
        "Create a free Microsoft Entra tenant (Azure free account) or Entra developer tenant and create the same groups there.",
        "Write a joiners.csv with 10 fictional people and a script that onboards them into the right OU and groups.",
        "Write a mover script that changes department, moves the OU and swaps group membership.",
        "Write a leaver script that disables the account, strips groups, moves it to the Disabled OU and logs everything.",
        "Produce an access report (CSV) of every user and their groups, and a dormant-account report.",
        "Write a README with an architecture diagram, how to run it, and screenshots. Push it to GitHub."
      ],
      rubric: ["Scripts run end to end without manual steps", "No passwords stored in the repo", "Every change is logged with timestamp", "README lets a stranger reproduce the lab"]
    },
    reading: [
      { t: "IAM for Beginners: a complete beginner's career roadmap", u: "https://iamforbeginners.com/identity-and-access-management-a-complete-beginners-career-roadmap/" },
      { t: "r/IdentityManagement: career roadmap, suggested labs", u: "https://www.reddit.com/r/IdentityManagement/comments/1qjxwx7/career_roadmap_in_iam_identity_suggested_labs_and/" },
      { t: "Yogesh Kumar: IAM roadmap post (LinkedIn)", u: "https://www.linkedin.com/posts/yogesh-kumar-4b673033_iam-cybersecurity-identitysecurity-activity-7457480515118321664-aX0d" },
      { t: "Video: IAM foundations", u: "https://www.youtube.com/watch?v=K4EQBw9X0GA" },
      { t: "Microsoft Learn: Entra ID documentation", u: "https://learn.microsoft.com/en-us/entra/" }
    ]
  });

  /* ------------------------------------------------------------------ */
  /* STAGE 2                                                              */
  /* ------------------------------------------------------------------ */
  S.push({
    id: "s2",
    n: 2,
    title: "Authentication & Federation",
    tagline: "Log in once, prove it strongly, and carry that proof safely to every app.",
    role: "IAM Analyst",
    outcomes: [
      "Rank MFA methods by phishing resistance and explain why",
      "Explain how passkeys work and why they defeat phishing",
      "Trace a SAML login and an OIDC login step by step",
      "Choose the right OAuth 2.0 grant for an app",
      "Decode and validate a JWT",
      "Design Conditional Access policies with a safe break-glass plan"
    ],
    lessons: [
      {
        id: "s2-l1", min: 30, title: "Passwords and MFA done right",
        summary: "Modern password rules, and why not all MFA is equal.",
        body: `
<h3>What modern guidance says about passwords</h3>
<p>NIST SP 800-63B changed the old habits. In short:</p>
<ul><li>Favour <strong>length</strong> over complexity rules; allow long passphrases and all characters.</li>
<li>Do <strong>not</strong> force periodic rotation; change passwords when there is evidence of compromise.</li>
<li>Screen new passwords against <strong>breached and common password</strong> lists.</li>
<li>Rate-limit attempts; drop password hints and knowledge-based questions.</li></ul>
<p>Servers must store passwords with a slow, salted hash designed for passwords (Argon2id, scrypt, bcrypt, PBKDF2), never plain SHA-256 or reversible encryption.</p>
<h3>MFA strength ladder</h3>
<table><tr><th>Method</th><th>Phishing-resistant?</th><th>Notes</th></tr>
<tr><td>SMS / voice code</td><td>No</td><td>SIM swap and real-time phishing</td></tr>
<tr><td>TOTP app (6-digit code)</td><td>No</td><td>Proxy phishing kits relay the code</td></tr>
<tr><td>Push approval</td><td>No</td><td>MFA fatigue / prompt bombing</td></tr>
<tr><td>Push with number matching + context</td><td>Better, not fully</td><td>Stops blind approvals</td></tr>
<tr><td>FIDO2 security key / passkey</td><td>Yes</td><td>Bound to the real website origin</td></tr>
<tr><td>Smart card / certificate (PIV, CBA)</td><td>Yes</td><td>Common in government</td></tr></table>
<h3>Attacks you must know</h3>
<ul><li><strong>Adversary-in-the-middle (AiTM) phishing</strong>: a proxy site relays your login to the real site and steals the session cookie, defeating code-based MFA.</li>
<li><strong>MFA fatigue</strong>: spamming push prompts until the user taps Approve.</li>
<li><strong>Password spraying</strong>: one common password tried against many accounts to avoid lockout.</li>
<li><strong>Credential stuffing</strong>: username/password pairs leaked from another site tried at scale.</li></ul>
`,
        keypoints: ["Length over complexity; no forced rotation", "Hash with Argon2id/bcrypt/scrypt/PBKDF2", "Only FIDO2/passkeys and certificates are phishing-resistant", "AiTM steals session cookies"],
        quiz: [
          { q: "Which MFA method is phishing-resistant?", o: ["SMS code", "TOTP app code", "Push approval", "FIDO2 security key"], a: 3, why: "FIDO2 signs a challenge bound to the real origin, so a fake site gets nothing usable." },
          { q: "Per NIST SP 800-63B, should users be forced to change passwords every 90 days?", o: ["Yes, always", "No, only on evidence of compromise", "Only admins", "Only with SMS MFA"], a: 1, why: "Forced rotation leads to weak predictable passwords." },
          { q: "One password like 'Winter2026!' tried across 5,000 accounts is…", o: ["Credential stuffing", "Password spraying", "Brute force on one account", "Pass-the-hash"], a: 1, why: "Spraying uses few passwords across many accounts to dodge lockouts." }
        ],
        cards: [
          { f: "Password spraying vs credential stuffing", b: "Spraying: few common passwords vs many accounts. Stuffing: leaked user/pass pairs replayed." },
          { f: "AiTM phishing", b: "Reverse proxy relays login to the real site and steals the session cookie, bypassing code MFA." },
          { f: "MFA fatigue", b: "Flooding push prompts until a user approves. Fix: number matching, phishing-resistant MFA." },
          { f: "Password hashing algorithms", b: "Argon2id, scrypt, bcrypt, PBKDF2: slow, salted, designed for passwords." }
        ]
      },
      {
        id: "s2-l2", min: 30, title: "Passkeys, FIDO2 and WebAuthn",
        summary: "Public-key login that a phishing site simply cannot replay.",
        body: `
<p>A <strong>passkey</strong> is a FIDO2 credential: a key pair created for one website. The private key never leaves the authenticator (phone, laptop TPM, or security key). The website only stores the public key.</p>
<h3>Registration</h3>
<ol><li>The site (Relying Party) sends a challenge and its ID (for example <code>lumen-clinic.example</code>).</li>
<li>The authenticator verifies the user locally (fingerprint, face, PIN) and creates a new key pair <em>scoped to that RP ID</em>.</li>
<li>The public key and a credential ID go back to the site.</li></ol>
<h3>Login</h3>
<ol><li>The site sends a fresh random challenge.</li>
<li>The browser passes the <strong>origin</strong> it is really on. The authenticator signs the challenge with the private key only if the origin matches the RP ID.</li>
<li>The site verifies the signature with the stored public key.</li></ol>
<p>A look-alike domain such as <code>lumen-c1inic.example</code> cannot get a valid signature, which is why passkeys are phishing-resistant. There is also no shared secret on the server to steal.</p>
<h3>Terms</h3>
<ul><li><strong>WebAuthn</strong>: the browser API. <strong>CTAP</strong>: protocol between browser and external authenticator. Together they are <strong>FIDO2</strong>.</li>
<li><strong>Synced passkeys</strong> are backed up across a user's devices by their platform (Apple, Google, Microsoft, password managers). <strong>Device-bound passkeys</strong> stay on one hardware key; preferred for admins.</li>
<li><strong>Attestation</strong> lets an organisation verify the authenticator's make and model, useful for allowing only approved keys.</li>
<li>The biometric check happens locally; the fingerprint is never sent to the server.</li></ul>
`,
        keypoints: ["Private key never leaves the device", "Signature bound to origin defeats phishing", "WebAuthn + CTAP = FIDO2", "Synced vs device-bound passkeys"],
        quiz: [
          { q: "Why can a phishing site not reuse a passkey login?", o: ["Passkeys expire every minute", "The signature is bound to the real origin/RP ID", "Passkeys need SMS", "Browsers block all phishing"], a: 1, why: "The authenticator refuses to sign for a non-matching origin." },
          { q: "What does the server store for a passkey?", o: ["The private key", "The user's fingerprint", "The public key and credential ID", "A password hash"], a: 2, why: "Only public material is stored, so a breach leaks nothing reusable." },
          { q: "For high-privilege admins, which is usually preferred?", o: ["Synced passkeys", "Device-bound passkeys on hardware keys", "SMS", "Security questions"], a: 1, why: "Device-bound keys can't be exported or synced to a compromised account." }
        ],
        cards: [
          { f: "Passkey", b: "FIDO2 key pair per website; private key stays on device; phishing-resistant." },
          { f: "WebAuthn vs CTAP", b: "WebAuthn: browser API for sites. CTAP: browser-to-authenticator protocol. Together = FIDO2." },
          { f: "Relying Party (RP) ID", b: "The domain a passkey is scoped to; signatures only work for that origin." },
          { f: "Attestation", b: "Proof of the authenticator's make/model so orgs can allow only approved keys." }
        ]
      },
      {
        id: "s2-l3", min: 25, title: "SSO and federation concepts",
        summary: "Identity providers, service providers, trust, and the flows between them.",
        body: `
<p><strong>Single sign-on (SSO)</strong> lets a user authenticate once to an <strong>Identity Provider (IdP)</strong> and then reach many applications without logging in again. <strong>Federation</strong> is the trust arrangement that makes this work across systems or organisations.</p>
<h3>The cast</h3>
<ul><li><strong>IdP</strong> (Entra ID, Okta, Keycloak, Ping): authenticates the user and issues assertions or tokens.</li>
<li><strong>SP</strong> (SAML term) or <strong>RP / client</strong> (OIDC term): the application that trusts the IdP.</li>
<li><strong>Trust</strong>: established up front by exchanging metadata, certificates or client registrations.</li></ul>
<h3>Two starting points</h3>
<ul><li><strong>SP-initiated</strong>: the user goes to the app first, gets redirected to the IdP, then sent back. Most secure and most common.</li>
<li><strong>IdP-initiated</strong>: the user clicks a tile in the IdP portal and an unsolicited assertion is posted to the app. Convenient but more exposed to replay and login CSRF, so validate carefully.</li></ul>
<h3>Sessions, plural</h3>
<p>There is an IdP session and a separate app session. Logging out of the app does not end the IdP session, which is why <strong>single logout (SLO)</strong> is notoriously unreliable. Short app sessions plus token revocation are often more effective.</p>
<h3>Why SSO is a security win</h3>
<ul><li>One place to enforce MFA and Conditional Access.</li><li>One switch to disable a leaver everywhere.</li><li>Fewer passwords for users to reuse.</li></ul>
<p>The flip side: the IdP becomes the crown jewel. Protect its admins with phishing-resistant MFA and PAM.</p>
`,
        keypoints: ["IdP authenticates; SP/RP trusts", "SP-initiated is safer than IdP-initiated", "IdP session ≠ app session", "SSO centralises MFA and offboarding"],
        quiz: [
          { q: "In SAML terms, the application that consumes the assertion is the…", o: ["IdP", "SP", "KDC", "PDP"], a: 1, why: "The Service Provider relies on the IdP's assertion." },
          { q: "Which SSO flow starts at the application?", o: ["IdP-initiated", "SP-initiated", "Device code", "Client credentials"], a: 1, why: "SP-initiated starts at the app and redirects to the IdP." },
          { q: "Biggest security benefit of SSO for offboarding?", o: ["Users choose better passwords", "Disabling one IdP account blocks access to all federated apps", "It removes the need for MFA", "Apps no longer need sessions"], a: 1, why: "A single kill switch at the IdP." }
        ],
        cards: [
          { f: "IdP", b: "Identity Provider: authenticates users and issues assertions/tokens (Entra, Okta, Keycloak)." },
          { f: "SP-initiated vs IdP-initiated SSO", b: "SP: starts at the app (safer). IdP: starts from the IdP portal with an unsolicited assertion." },
          { f: "Single logout (SLO)", b: "Attempt to end all app sessions at once; often unreliable in practice." },
          { f: "Federation", b: "Pre-established trust that lets one domain accept identities from another." }
        ]
      },
      {
        id: "s2-l4", min: 35, title: "SAML 2.0 in depth",
        summary: "XML assertions, metadata, bindings and the errors you will troubleshoot.",
        body: `
<p>SAML 2.0 (2005) is still the workhorse of enterprise SSO. It moves a signed XML <strong>assertion</strong> from the IdP to the SP through the user's browser.</p>
<h3>SP-initiated flow</h3>
<ol><li>User opens <code>app.example.com</code>; the SP has no session.</li>
<li>SP builds an <code>&lt;AuthnRequest&gt;</code> and redirects the browser to the IdP (HTTP-Redirect binding).</li>
<li>IdP authenticates the user (MFA, Conditional Access).</li>
<li>IdP returns an HTML form that auto-POSTs a <code>&lt;Response&gt;</code> containing a signed <code>&lt;Assertion&gt;</code> to the SP's <strong>ACS URL</strong> (HTTP-POST binding).</li>
<li>SP validates the signature and conditions, creates its session.</li></ol>
<h3>What is inside an assertion</h3>
<ul><li><strong>Issuer</strong>: the IdP's Entity ID.</li>
<li><strong>Subject / NameID</strong>: who the user is (email, persistent ID).</li>
<li><strong>Conditions</strong>: <code>NotBefore</code>, <code>NotOnOrAfter</code>, <code>AudienceRestriction</code> (must equal the SP's Entity ID).</li>
<li><strong>AuthnStatement</strong>: when and how the user authenticated.</li>
<li><strong>AttributeStatement</strong>: claims like email, department, groups.</li>
<li><strong>Signature</strong>: XML digital signature with the IdP's private key.</li></ul>
<h3>Setting up a SAML app (both sides exchange)</h3>
<table><tr><th>SP gives IdP</th><th>IdP gives SP</th></tr>
<tr><td>Entity ID, ACS URL, NameID format, required attributes</td><td>IdP Entity ID, SSO URL, signing certificate (usually as a metadata XML)</td></tr></table>
<h3>Top troubleshooting errors</h3>
<ul><li><strong>Audience mismatch</strong>: Entity ID typed differently on each side (trailing slash!).</li>
<li><strong>Clock skew</strong>: server time off by minutes, assertion looks expired or not yet valid.</li>
<li><strong>Invalid signature</strong>: IdP rotated its certificate; SP still trusts the old one.</li>
<li><strong>Wrong NameID</strong>: the app expects email but gets an opaque ID, so the user is "not found".</li></ul>
<p>Use a browser extension such as SAML-tracer to see the raw messages. Security notes: always validate the signature over the <em>assertion you actually use</em> (XML signature wrapping attacks), reject replayed assertion IDs, and prefer SP-initiated flows.</p>
`,
        keypoints: ["AuthnRequest via Redirect, Response via POST to ACS", "Audience must match SP Entity ID", "Clock skew and cert rotation are top errors", "Beware XML signature wrapping"],
        quiz: [
          { q: "Where does the IdP send the SAML Response?", o: ["The SP's Entity ID", "The SP's ACS URL", "The IdP's SSO URL", "The JWKS endpoint"], a: 1, why: "The Assertion Consumer Service URL receives the POSTed response." },
          { q: "Users suddenly get 'invalid signature' on a SAML app that worked yesterday. Most likely cause?", o: ["User forgot password", "IdP signing certificate rotated", "Wrong scopes", "Missing PKCE"], a: 1, why: "The SP still trusts the old certificate." },
          { q: "Which condition restricts which SP may accept the assertion?", o: ["NotBefore", "AudienceRestriction", "NameID", "AuthnContext"], a: 1, why: "AudienceRestriction must equal the SP Entity ID." }
        ],
        cards: [
          { f: "ACS URL", b: "Assertion Consumer Service: the SP endpoint that receives the SAML Response via POST." },
          { f: "SAML Entity ID", b: "Unique identifier of an IdP or SP; used as Issuer and Audience." },
          { f: "SAML bindings", b: "HTTP-Redirect (AuthnRequest in URL) and HTTP-POST (Response via auto-submitted form)." },
          { f: "Top SAML errors", b: "Audience mismatch, clock skew, rotated signing cert, wrong NameID format." },
          { f: "XML signature wrapping", b: "Attack that moves signed XML so the app reads an unsigned, forged assertion." }
        ]
      },
      {
        id: "s2-l5", min: 40, title: "OAuth 2.0: delegated authorization",
        summary: "Roles, grants, scopes and tokens, and which flows you should never use.",
        body: `
<p>OAuth 2.0 (RFC 6749) is <strong>not an authentication protocol</strong>. It lets a user (or a service) grant an application limited access to an API without handing over a password. The output is an <strong>access token</strong>.</p>
<h3>Four roles</h3>
<ul><li><strong>Resource owner</strong>: usually the user.</li><li><strong>Client</strong>: the app that wants access.</li>
<li><strong>Authorization server (AS)</strong>: issues tokens (Entra ID, Okta, Keycloak, Auth0).</li>
<li><strong>Resource server (RS)</strong>: the API that accepts tokens.</li></ul>
<h3>Grants (flows)</h3>
<table><tr><th>Grant</th><th>Use it for</th></tr>
<tr><td><strong>Authorization code + PKCE</strong></td><td>Any app with a user: web, SPA, mobile, desktop. The default.</td></tr>
<tr><td><strong>Client credentials</strong></td><td>Service-to-service, no user. Machine identities.</td></tr>
<tr><td><strong>Device authorization</strong></td><td>TVs, CLIs and devices without a browser.</td></tr>
<tr><td><strong>Refresh token</strong></td><td>Getting new access tokens without a new login.</td></tr>
<tr><td><s>Implicit</s></td><td>Deprecated: tokens leak in URLs.</td></tr>
<tr><td><s>Resource owner password</s></td><td>Deprecated: app handles the password, breaks MFA.</td></tr></table>
<h3>Authorization code + PKCE step by step</h3>
<ol><li>Client creates a random <code>code_verifier</code> and its SHA-256 hash, the <code>code_challenge</code>.</li>
<li>Browser is sent to <code>/authorize?response_type=code&amp;client_id=…&amp;redirect_uri=…&amp;scope=…&amp;state=…&amp;code_challenge=…&amp;code_challenge_method=S256</code>.</li>
<li>User logs in and consents; AS redirects back with a short-lived <code>code</code> and the same <code>state</code>.</li>
<li>Client POSTs the code plus the original <code>code_verifier</code> to <code>/token</code>.</li>
<li>AS checks the hash matches, returns access token (and maybe refresh token).</li></ol>
<p>PKCE (RFC 7636) stops a stolen authorization code from being redeemed by an attacker. <code>state</code> protects against CSRF.</p>
<h3>Scopes and consent</h3>
<p>Scopes (<code>calendar.read</code>, <code>User.Read</code>) limit what the token can do. <strong>Illicit consent grant</strong> attacks trick users into granting a malicious app broad scopes such as reading all mail; admins should restrict user consent.</p>
<h3>Where OAuth is heading</h3>
<p>OAuth 2.1 consolidates current best practice: PKCE for everyone, no implicit or password grants, exact redirect URI matching. The OAuth 2.0 Security Best Current Practice (RFC 9700) is the reference to follow today. Sender-constrained tokens (DPoP, mTLS) bind tokens to a key so stolen tokens are useless.</p>
`,
        keypoints: ["OAuth = delegated authorization, not login", "Auth code + PKCE for user apps", "Client credentials for machines", "Implicit and password grants are deprecated", "Watch for illicit consent grants"],
        quiz: [
          { q: "A nightly batch job calls an API with no user involved. Which grant?", o: ["Authorization code + PKCE", "Client credentials", "Implicit", "Device code"], a: 1, why: "Client credentials is for machine-to-machine access." },
          { q: "What does PKCE protect against?", o: ["Phishing of passwords", "Interception and redemption of the authorization code", "Token expiry", "XML signature wrapping"], a: 1, why: "Only the client with the original code_verifier can redeem the code." },
          { q: "Which OAuth flow is deprecated?", o: ["Authorization code", "Client credentials", "Implicit", "Refresh token"], a: 2, why: "Implicit returns tokens in the URL fragment and is removed in OAuth 2.1." }
        ],
        cards: [
          { f: "OAuth 2.0 four roles", b: "Resource owner, client, authorization server, resource server." },
          { f: "PKCE", b: "Proof Key for Code Exchange: code_verifier + S256 code_challenge so stolen codes are useless." },
          { f: "OAuth state parameter", b: "Random value echoed back to the client to prevent CSRF." },
          { f: "Illicit consent grant", b: "Phishing a user into consenting to a malicious app with broad scopes." },
          { f: "Which grant for a CLI on a server without a browser?", b: "Device authorization grant (device code flow)." }
        ]
      },
      {
        id: "s2-l6", min: 40, title: "OpenID Connect and JWTs",
        summary: "The identity layer on top of OAuth, and how to read and validate a token.",
        body: `
<p><strong>OpenID Connect (OIDC)</strong> adds authentication to OAuth 2.0. Request the <code>openid</code> scope and, alongside the access token, you receive an <strong>ID token</strong>: a signed statement of who the user is and how they logged in.</p>
<h3>ID token vs access token</h3>
<table><tr><th></th><th>ID token</th><th>Access token</th></tr>
<tr><td>Audience</td><td>The client app</td><td>The API (resource server)</td></tr>
<tr><td>Purpose</td><td>Tell the app who logged in</td><td>Call an API</td></tr>
<tr><td>Format</td><td>Always a JWT</td><td>JWT or opaque string</td></tr></table>
<p>Never send an ID token to an API as a bearer token, and never trust an access token as proof of login in your app.</p>
<h3>Discovery</h3>
<p>Every OIDC provider publishes <code>/.well-known/openid-configuration</code> listing its issuer, authorize and token endpoints, userinfo endpoint and <code>jwks_uri</code>, where its public signing keys live.</p>
<h3>JWT anatomy</h3>
<p>A JSON Web Token (RFC 7519) is three base64url parts joined by dots: <code>header.payload.signature</code>.</p>
<ul><li><strong>Header</strong>: <code>alg</code> (RS256, ES256), <code>kid</code> (which key signed it).</li>
<li><strong>Payload claims</strong>: <code>iss</code> issuer, <code>sub</code> subject, <code>aud</code> audience, <code>exp</code> expiry, <code>iat</code> issued at, <code>nbf</code>, <code>nonce</code>, plus custom claims like email or groups.</li>
<li><strong>Signature</strong>: proves integrity. It is <em>signed, not encrypted</em>: anyone can read the payload, so never put secrets in it.</li></ul>
<h3>Validation checklist</h3>
<ol><li>Signature verifies with a key from the issuer's JWKS (match <code>kid</code>).</li>
<li><code>alg</code> is one you expect. Reject <code>none</code> and do not let an attacker switch RS256 to HS256.</li>
<li><code>iss</code> equals the expected issuer exactly.</li>
<li><code>aud</code> contains your client ID or API identifier.</li>
<li><code>exp</code> is in the future, <code>nbf</code>/<code>iat</code> reasonable, allowing small clock skew.</li>
<li>For ID tokens, <code>nonce</code> matches the one you sent.</li></ol>
<p>Try the JWT decoder below with the sample token, then paste a token from your own lab. Decoding happens only in your browser.</p>
<div data-widget="jwt"></div>
`,
        keypoints: ["OIDC = OAuth + ID token", "ID token for the app, access token for the API", "JWT = header.payload.signature, signed not encrypted", "Validate sig, alg, iss, aud, exp, nonce"],
        quiz: [
          { q: "Which scope turns an OAuth request into an OIDC request?", o: ["profile", "openid", "offline_access", "email"], a: 1, why: "The openid scope signals OIDC and yields an ID token." },
          { q: "Is a standard signed JWT payload secret?", o: ["Yes, it is encrypted", "No, anyone can base64url-decode it", "Only the exp claim is hidden", "Only on HTTPS"], a: 1, why: "JWS tokens are signed for integrity, not encrypted." },
          { q: "An API receives a token whose 'aud' is a different API. It should…", o: ["Accept it if the signature is valid", "Reject it", "Ask the user to log in again", "Refresh it"], a: 1, why: "Audience mismatch means the token was not minted for this API." }
        ],
        cards: [
          { f: "ID token", b: "OIDC JWT for the client app describing the authenticated user (iss, sub, aud, exp, nonce)." },
          { f: "JWT structure", b: "base64url(header).base64url(payload).signature" },
          { f: "JWKS", b: "JSON Web Key Set: the IdP's public signing keys, found via jwks_uri in discovery." },
          { f: "alg=none attack", b: "Forged unsigned token accepted by a lax library. Always pin allowed algorithms." },
          { f: "OIDC discovery URL", b: "/.well-known/openid-configuration" }
        ]
      },
      {
        id: "s2-l7", min: 30, title: "Conditional Access and adaptive authentication",
        summary: "Policies that weigh who, what device, where and how risky, every time.",
        body: `
<p>Static rules (password + MFA once a day) are not enough. <strong>Conditional Access</strong> (Entra ID's name; Okta calls them authentication policies) evaluates signals at every sign-in and token refresh.</p>
<h3>Signals → decision → enforcement</h3>
<table><tr><th>Signals</th><th>Decisions</th></tr>
<tr><td>User and group, role<br>Application being accessed<br>Device: managed, compliant, OS<br>Location: country, IP range<br>Sign-in and user risk (impossible travel, leaked credentials)<br>Client app (browser, legacy protocol)</td><td>Block<br>Grant, require MFA<br>Require phishing-resistant MFA (authentication strength)<br>Require compliant or hybrid-joined device<br>Require password change<br>Session controls: sign-in frequency, no persistent browser, app-enforced restrictions</td></tr></table>
<h3>A sensible baseline</h3>
<ol><li>Require MFA for all users.</li><li>Block legacy authentication (protocols that cannot do MFA).</li>
<li>Require phishing-resistant MFA for admin roles.</li><li>Require a compliant device for sensitive apps.</li>
<li>Block or step up on high sign-in risk.</li></ol>
<h3>Do not lock yourself out</h3>
<ul><li>Keep two <strong>break-glass</strong> (emergency access) accounts: cloud-only, excluded from most policies, with long random credentials or FIDO2 keys stored securely, and alert on every use.</li>
<li>Roll out new policies in <strong>report-only</strong> mode first and read the impact.</li>
<li>Use the What If tool to test a user and app combination.</li></ul>
<p>Try it below: change the sign-in and watch which policies apply.</p>
<div data-widget="cawhatif"></div>
`,
        keypoints: ["Signals → decision → enforcement on every sign-in", "Block legacy auth", "Phishing-resistant MFA for admins", "Two monitored break-glass accounts", "Report-only before enforce"],
        quiz: [
          { q: "Why block legacy authentication protocols?", o: ["They are slow", "They cannot perform MFA, so attackers use them to bypass it", "They cost licences", "They break SAML"], a: 1, why: "Old protocols like basic auth skip MFA entirely." },
          { q: "What is a break-glass account?", o: ["A shared helpdesk login", "An emergency admin account excluded from most CA policies and monitored", "A test account", "A guest account"], a: 1, why: "It guarantees access if CA or MFA fails, and every use is alerted." },
          { q: "Before enforcing a new Conditional Access policy you should…", o: ["Email all users", "Run it in report-only mode", "Disable MFA", "Delete old policies"], a: 1, why: "Report-only shows impact without blocking anyone." }
        ],
        cards: [
          { f: "Conditional Access signals", b: "User/group, app, device state, location, risk, client app." },
          { f: "Break-glass account", b: "Emergency cloud-only admin, excluded from CA, strong credentials, alert on every use." },
          { f: "Report-only mode", b: "Evaluate a CA policy and log results without enforcing it." },
          { f: "Authentication strength", b: "CA control that requires specific MFA methods, e.g. phishing-resistant only." }
        ]
      }
    ],
    assignment: {
      id: "s2-asg", min: 90, title: "Trace and annotate two logins",
      brief: "Capture a real SAML login and a real OIDC login (from a free Okta Integrator tenant, Entra tenant or Keycloak) and explain every hop.",
      steps: [
        "Install a SAML tracing extension and open your browser's developer tools Network tab.",
        "Perform an SP-initiated SAML login. Save the AuthnRequest and Response; identify Issuer, Audience, NameID, NotOnOrAfter and attributes.",
        "Perform an OIDC authorization code + PKCE login. Capture the /authorize request, the redirect with code and state, and the token response.",
        "Decode the ID token in the JWT decoder (Lesson 2.6). Validate iss, aud, exp and nonce by hand.",
        "Write a sequence diagram for each flow and list three things that could go wrong at each step."
      ],
      deliverables: ["Annotated SAML Response (secrets redacted)", "Annotated OIDC request/response set", "Two sequence diagrams", "Failure-mode table"],
      reflectPrompt: "Which claim or attribute surprised you most, and why?"
    },
    capstone: {
      id: "s2-cap", min: 360, title: "SSO lab: Keycloak + Okta/Entra federation",
      brief: "Run your own identity provider, connect two apps with OIDC and SAML, enforce strong MFA, and write the runbook a helpdesk would use.",
      milestones: [
        "Run Keycloak in Docker in dev mode and create a realm 'lumen' with 5 test users and 2 groups.",
        "Register an OIDC client (confidential, auth code + PKCE) and connect a sample app (for example oauth2-proxy or a small Node/Python app).",
        "Register a SAML client and connect a SAML test SP; map email and groups as attributes.",
        "Enable TOTP and WebAuthn (passkey) as required actions; require WebAuthn for the admin group.",
        "In a free Okta Integrator or Entra tenant, set up the same app with SSO and an MFA / Conditional Access policy.",
        "Federate: make Keycloak an identity provider for the Okta or Entra tenant (or the reverse) and log in across the trust.",
        "Write a troubleshooting runbook for the top 6 SSO errors with screenshots.",
        "Add the lab, diagrams and runbook to your GitHub portfolio."
      ],
      rubric: ["Both protocols work end to end", "Admins can only log in with WebAuthn", "No client secrets committed", "Runbook solves real errors you reproduced"]
    },
    reading: [
      { t: "IAM Roadmap", u: "https://iamroadmap.com/" },
      { t: "Argus by Genix: IAM trends for 2025", u: "https://argusbygenix.com/the-roadmap-for-the-future-of-identity-access-management-key-iam-trends-for-2025/" },
      { t: "Video: authentication and federation walkthrough", u: "https://www.youtube.com/watch?v=_goZxaKCkCI&t=10" },
      { t: "NIST SP 800-63B Digital Identity Guidelines", u: "https://pages.nist.gov/800-63-3/sp800-63b.html" },
      { t: "OpenID Connect Core 1.0", u: "https://openid.net/specs/openid-connect-core-1_0.html" },
      { t: "RFC 9700: OAuth 2.0 Security Best Current Practice", u: "https://datatracker.ietf.org/doc/html/rfc9700" },
      { t: "passkeys.dev", u: "https://passkeys.dev/" }
    ]
  });

  /* ------------------------------------------------------------------ */
  /* STAGE 3                                                              */
  /* ------------------------------------------------------------------ */
  S.push({
    id: "s3",
    n: 3,
    title: "Governance, PAM & Cloud",
    tagline: "Prove access is right, lock down the keys to the kingdom, and extend it all to cloud and machines.",
    role: "IAM Engineer",
    outcomes: [
      "Explain the components of an IGA platform",
      "Run a defensible access review and produce audit evidence",
      "Design a PAM programme with vaulting, JIT and session monitoring",
      "Govern non-human identities and secrets",
      "Write and evaluate AWS IAM policies; use Azure and GCP RBAC",
      "Map Zero Trust principles to identity controls"
    ],
    lessons: [
      {
        id: "s3-l1", min: 30, title: "Identity Governance & Administration (IGA)",
        summary: "The system of record for who has access to what, and why.",
        body: `
<p>Access management decides access at login. <strong>Identity Governance and Administration</strong> answers the auditor's questions: <em>Who has access to what? Who approved it? Is it still appropriate?</em></p>
<h3>Building blocks of an IGA platform</h3>
<ul><li><strong>Identity warehouse</strong>: aggregates accounts and entitlements from every connected app.</li>
<li><strong>Connectors</strong>: read (aggregate) and write (provision) to AD, Entra, SaaS, databases, mainframes. Disconnected apps use manual tickets.</li>
<li><strong>Correlation</strong>: links each account to its owning identity; uncorrelated accounts are orphans to investigate.</li>
<li><strong>Lifecycle workflows</strong>: JML automation driven by HR.</li>
<li><strong>Access request</strong>: a catalogue where users ask for access, with approvals by manager and owner.</li>
<li><strong>Role management and role mining</strong>: analyse who has what to propose roles.</li>
<li><strong>Policy</strong>: SoD rules, preventive and detective.</li>
<li><strong>Certification</strong>: periodic access reviews (next lesson).</li>
<li><strong>Reporting and analytics</strong>: evidence for auditors, outlier detection.</li></ul>
<h3>Platforms you will hear about</h3>
<p>SailPoint (Identity Security Cloud and IdentityIQ), Saviynt, Omada, One Identity, Microsoft Entra ID Governance, and open-source midPoint. The concepts transfer between them.</p>
<h3>Typical implementation order</h3>
<ol><li>Connect the HR source and AD/Entra.</li><li>Automate JML for birthright access.</li>
<li>Onboard high-risk apps (finance, clinical, admin consoles).</li><li>Launch certifications.</li>
<li>Add access requests and SoD.</li><li>Mine roles once data is clean.</li></ol>
`,
        keypoints: ["IGA answers who has what, who approved, still right?", "Aggregate, correlate, provision", "Certifications and SoD live in IGA", "Start with HR + directory, then high-risk apps"],
        quiz: [
          { q: "Accounts that cannot be linked to any identity after aggregation are…", o: ["Birthright accounts", "Uncorrelated / orphan accounts to investigate", "Service principals", "Break-glass accounts"], a: 1, why: "Correlation failures reveal orphans or naming mismatches." },
          { q: "Which IGA capability proposes roles from existing access patterns?", o: ["Certification", "Role mining", "SCIM", "Session recording"], a: 1, why: "Role mining analyses current entitlements to suggest roles." },
          { q: "What usually comes first in an IGA rollout?", o: ["Role mining", "Connecting the HR source and directory", "Session recording", "Passkeys"], a: 1, why: "Everything depends on authoritative identity data." }
        ],
        cards: [
          { f: "IGA", b: "Identity Governance & Administration: lifecycle, requests, certifications, SoD, audit reporting." },
          { f: "Aggregation vs provisioning", b: "Aggregation reads accounts/entitlements into IGA; provisioning writes changes out." },
          { f: "Correlation", b: "Linking a target-system account to the identity who owns it." },
          { f: "Role mining", b: "Analysing current access to discover candidate roles." }
        ]
      },
      {
        id: "s3-l2", min: 30, title: "Access reviews, certifications and audit",
        summary: "Making reviews meaningful instead of a click-approve marathon.",
        body: `
<p>An <strong>access review</strong> (also called certification or attestation) asks a responsible person to confirm each access is still needed. Regulators and frameworks expect them: SOX for financial systems, HIPAA for health data, PCI DSS, ISO/IEC 27001 and SOC 2.</p>
<h3>Types of review</h3>
<ul><li><strong>Manager review</strong>: each manager reviews their direct reports' access.</li>
<li><strong>Application owner review</strong>: the owner of an app reviews everyone with access to it.</li>
<li><strong>Privileged access review</strong>: admin rights, more often (monthly or quarterly).</li>
<li><strong>Event-based / micro-certification</strong>: triggered by a move or a risky change instead of a calendar.</li></ul>
<h3>Rubber-stamping and how to stop it</h3>
<p>Reviewers facing 400 lines will approve all. Make decisions easier:</p>
<ul><li>Show business-friendly entitlement descriptions, not "GRP_FIN_AP_RW_03".</li>
<li>Highlight risk: SoD conflicts, dormant use, access peers do not have.</li>
<li>Pre-revoke obvious cases (terminated users) automatically.</li>
<li>Track reviewer behaviour: 100% approve in 40 seconds is a finding itself.</li></ul>
<h3>Closing the loop</h3>
<p>A revoke decision that is never executed is worse than no review, because the report claims a control that did not happen. Verify remediation by re-aggregating the target system.</p>
<h3>Evidence auditors ask for</h3>
<ul><li>Scope and population (which apps, which users, as of what date).</li><li>Who reviewed, when, and each decision.</li>
<li>Proof revocations were completed.</li><li>Exceptions with justification and expiry.</li></ul>
<h3>Metrics that matter</h3>
<p>Review completion rate, revoke rate, time to remediate, orphan account count, SoD violations open, leaver deprovisioning time.</p>
`,
        keypoints: ["Manager, owner, privileged, event-based reviews", "Fight rubber-stamping with context and risk", "Verify revocations happened", "Keep evidence of scope, decisions, remediation"],
        quiz: [
          { q: "A reviewer approves 380 items in 2 minutes. This is called…", o: ["Role mining", "Rubber-stamping", "JIT access", "Attestation drift"], a: 1, why: "Blind approvals defeat the review's purpose." },
          { q: "What must you prove after a review besides decisions?", o: ["That users liked the review", "That revocations were actually executed", "The colour of the report", "Password age"], a: 1, why: "Remediation evidence closes the loop for auditors." },
          { q: "A review triggered by a department change is a…", o: ["Annual certification", "Micro-certification / event-based review", "Penetration test", "SCIM sync"], a: 1, why: "It is driven by an event, not the calendar." }
        ],
        cards: [
          { f: "Access certification", b: "Periodic confirmation by a manager or owner that each access is still needed." },
          { f: "Rubber-stamping", b: "Approving everything without real review. Counter with context, risk flags, small batches." },
          { f: "Closed-loop remediation", b: "Verifying revoke decisions were executed in the target system." },
          { f: "Frameworks expecting access reviews", b: "SOX, HIPAA, PCI DSS, ISO/IEC 27001, SOC 2." }
        ]
      },
      {
        id: "s3-l3", min: 35, title: "Privileged Access Management (PAM)",
        summary: "Vault the keys, grant just in time, watch the sessions.",
        body: `
<p>Privileged accounts can change systems, read everything or erase evidence. Attackers who reach one can own the environment. <strong>PAM</strong> reduces how many exist, how long they are usable and what they can do unobserved.</p>
<h3>Kinds of privileged accounts</h3>
<ul><li>Domain and enterprise admins, Entra Global Administrators, cloud root accounts.</li>
<li>Local administrator and Linux root accounts on servers and workstations.</li>
<li>Service accounts running applications and scheduled tasks.</li>
<li>Network device, database (DBA) and application admin accounts.</li>
<li>Emergency / break-glass accounts.</li></ul>
<h3>Core PAM capabilities</h3>
<ul><li><strong>Discovery</strong>: find every privileged account, including forgotten ones.</li>
<li><strong>Vaulting</strong>: store credentials in an encrypted vault; humans check them out instead of knowing them.</li>
<li><strong>Rotation</strong>: change the password after each use or on a schedule.</li>
<li><strong>Session management</strong>: connect through a proxy that isolates, records and can terminate the session.</li>
<li><strong>JIT elevation</strong>: request admin rights for a period with approval (Entra PIM, CyberArk, BeyondTrust, Delinea).</li>
<li><strong>Endpoint privilege management</strong>: remove local admin from users, elevate single apps.</li></ul>
<h3>Good practice for admins</h3>
<ul><li><strong>Separate admin accounts</strong> (ava-adm) from daily accounts; no email or browsing as admin.</li>
<li><strong>Tiering</strong>: tier 0 (identity systems: DCs, Entra, PKI), tier 1 (servers), tier 2 (workstations). Tier 0 credentials never touch lower tiers.</li>
<li><strong>Privileged access workstations (PAW)</strong> for tier 0 work.</li>
<li><strong>Windows LAPS</strong> for unique, rotated local admin passwords.</li>
<li>Phishing-resistant MFA on every privileged path.</li></ul>
<h3>Attacks PAM blocks</h3>
<p>Pass-the-hash and pass-the-ticket (reusing captured credentials), Kerberoasting (cracking service account tickets offline, so use long random passwords or gMSAs), and lateral movement using the same local admin password everywhere.</p>
`,
        keypoints: ["Discover, vault, rotate, monitor, JIT", "Separate admin accounts and tiering", "LAPS for local admins", "gMSA / long passwords stop Kerberoasting"],
        quiz: [
          { q: "In the tiered admin model, which tier holds domain controllers and Entra ID?", o: ["Tier 0", "Tier 1", "Tier 2", "Tier 3"], a: 0, why: "Tier 0 is identity infrastructure that controls everything else." },
          { q: "Which control stops reuse of one local admin password across all PCs?", o: ["SCIM", "Windows LAPS", "SAML", "Role mining"], a: 1, why: "LAPS sets unique, rotated local admin passwords per device." },
          { q: "Kerberoasting targets…", o: ["User passkeys", "Service accounts with SPNs and weak passwords", "SAML assertions", "SCIM tokens"], a: 1, why: "Tickets for service accounts can be cracked offline if passwords are weak." }
        ],
        cards: [
          { f: "PAM core capabilities", b: "Discovery, vaulting, rotation, session management/recording, JIT elevation." },
          { f: "Admin tiering", b: "Tier 0 identity systems, Tier 1 servers, Tier 2 workstations; no credential flows downward." },
          { f: "Windows LAPS", b: "Unique, rotated local administrator password per machine, stored in AD/Entra." },
          { f: "Kerberoasting", b: "Requesting service tickets and cracking service-account passwords offline. Fix: gMSA, long passwords." },
          { f: "PAW", b: "Privileged Access Workstation: hardened device used only for admin work." }
        ]
      },
      {
        id: "s3-l4", min: 30, title: "Secrets and non-human identities",
        summary: "Service accounts, API keys, workloads and AI agents now outnumber people.",
        body: `
<p><strong>Non-human identities (NHIs)</strong> include service accounts, service principals, API keys, OAuth apps, bots, CI/CD pipelines, containers, IoT devices and AI agents. In most organisations they outnumber human users many times over, have weaker ownership and rarely get reviewed.</p>
<h3>Common NHI problems</h3>
<ul><li>Secrets hard-coded in source code, config files and CI variables.</li>
<li>Long-lived keys that never expire or rotate.</li><li>No owner, so no one notices when they are abused.</li>
<li>Broad permissions granted "to make it work".</li></ul>
<h3>Secrets management</h3>
<ul><li>Store secrets in a vault: HashiCorp Vault, AWS Secrets Manager, Azure Key Vault, GCP Secret Manager, CyberArk Conjur.</li>
<li>Apps fetch secrets at runtime with their own identity; nothing sits in code.</li>
<li><strong>Dynamic secrets</strong>: the vault creates a short-lived database user on request and deletes it after.</li>
<li>Scan repositories for leaked secrets (gitleaks, GitHub secret scanning) and rotate immediately when found.</li></ul>
<h3>Better than secrets: workload identity</h3>
<p>The strongest move is to need no secret at all. Platforms issue short-lived credentials to the workload itself:</p>
<ul><li>AWS IAM roles for EC2/Lambda/EKS, Azure <strong>managed identities</strong>, GCP service account attachment.</li>
<li><strong>Workload identity federation</strong>: a GitHub Actions job presents its OIDC token to AWS/Azure/GCP and receives temporary cloud credentials. No stored keys.</li>
<li>SPIFFE/SPIRE issue workload identities across platforms.</li></ul>
<h3>Govern NHIs like humans</h3>
<p>Every NHI needs an owner, a purpose, least-privilege permissions, an expiry and a place in access reviews.</p>
`,
        keypoints: ["NHIs outnumber humans and lack owners", "Vault secrets; never in code", "Prefer workload identity / federation over keys", "Owner, purpose, expiry, review for every NHI"],
        quiz: [
          { q: "Best way for GitHub Actions to deploy to AWS?", o: ["Store an IAM user access key as a repo secret", "Use OIDC workload identity federation to assume a role", "Hard-code keys in the workflow", "Use the root account"], a: 1, why: "Federation gives short-lived credentials with no stored key." },
          { q: "A vault that creates a temporary DB user per request is issuing…", o: ["Static secrets", "Dynamic secrets", "Passkeys", "SAML assertions"], a: 1, why: "Dynamic secrets are generated on demand and expire." },
          { q: "Azure's way for a VM to authenticate without a stored secret is…", o: ["Managed identity", "Guest account", "Break-glass", "Distribution group"], a: 0, why: "Managed identities get tokens from the platform." }
        ],
        cards: [
          { f: "Non-human identity (NHI)", b: "Service accounts, principals, API keys, bots, pipelines, workloads, AI agents." },
          { f: "Dynamic secret", b: "Short-lived credential created on demand by a vault and revoked after use." },
          { f: "Workload identity federation", b: "Trade a workload's OIDC token (e.g. GitHub Actions) for short-lived cloud credentials." },
          { f: "Managed identity", b: "Azure-provided identity for a resource; no secret to store or rotate." }
        ]
      },
      {
        id: "s3-l5", min: 40, title: "AWS IAM",
        summary: "Principals, JSON policies and the evaluation logic you must know cold.",
        body: `
<h3>Principals</h3>
<ul><li><strong>Root user</strong>: owns the account. Lock it with MFA, do not use it day to day, have no access keys.</li>
<li><strong>IAM users</strong>: long-lived credentials. Avoid for humans; prefer federation.</li>
<li><strong>IAM roles</strong>: assumed temporarily via STS (<code>AssumeRole</code>). Used by people (via IAM Identity Center), services and other accounts.</li>
<li><strong>IAM Identity Center</strong>: the recommended way for workforce SSO into many AWS accounts, connected to Entra ID or Okta.</li></ul>
<h3>Policy anatomy</h3>
<pre>{
  "Version": "2012-10-17",
  "Statement": [{
    "Sid": "ReadClinicReports",
    "Effect": "Allow",
    "Action": ["s3:GetObject"],
    "Resource": "arn:aws:s3:::lumen-reports/finance/*",
    "Condition": { "Bool": { "aws:MultiFactorAuthPresent": "true" } }
  }]
}</pre>
<h3>Policy types</h3>
<ul><li><strong>Identity-based</strong>: attached to users, groups, roles.</li>
<li><strong>Resource-based</strong>: attached to the resource (S3 bucket policy, KMS key policy, role trust policy).</li>
<li><strong>Permissions boundary</strong>: maximum a user or role can ever get.</li>
<li><strong>Service Control Policies (SCPs)</strong>: guardrails across accounts in AWS Organizations.</li>
<li><strong>Session policies</strong>: further limit a single assumed-role session.</li></ul>
<h3>Evaluation logic (memorise this)</h3>
<ol><li>Everything starts as <strong>implicit deny</strong>.</li>
<li>Any applicable <strong>explicit Deny wins</strong>, always.</li>
<li>SCPs, boundaries and session policies must all allow (they filter, they do not grant).</li>
<li>Then an identity-based or resource-based <strong>Allow</strong> is needed.</li></ol>
<h3>Least-privilege tooling</h3>
<p>IAM Access Analyzer finds resources shared outside your account and generates policies from CloudTrail activity. "Last accessed" data shows unused permissions to remove.</p>
<h3>Practise the evaluation logic</h3>
<div data-widget="awspolicy"></div>
`,
        keypoints: ["Root: MFA, no keys, no daily use", "Prefer roles and Identity Center over IAM users", "Explicit deny > allow > implicit deny", "SCPs and boundaries filter, never grant"],
        quiz: [
          { q: "An identity policy allows s3:* but an SCP denies s3:DeleteBucket. Can the user delete a bucket?", o: ["Yes, identity policy allows it", "No, explicit deny wins", "Only with MFA", "Only the root user can"], a: 1, why: "Any explicit deny overrides allows." },
          { q: "Do SCPs grant permissions?", o: ["Yes, to every account", "No, they only set the maximum allowed", "Only to the root user", "Only for S3"], a: 1, why: "SCPs are guardrails; an Allow is still needed in identity or resource policy." },
          { q: "Recommended way for a workforce to sign in to many AWS accounts?", o: ["One IAM user per account per person", "IAM Identity Center federated with the corporate IdP", "Shared root credentials", "Access keys in a spreadsheet"], a: 1, why: "Identity Center gives SSO and temporary role credentials." }
        ],
        cards: [
          { f: "AWS policy evaluation order", b: "Implicit deny → explicit Deny wins → SCP/boundary/session must allow → need an Allow." },
          { f: "Permissions boundary", b: "Sets the maximum permissions an IAM user or role can have; doesn't grant." },
          { f: "STS AssumeRole", b: "Returns temporary credentials for a role; basis of cross-account and federated access." },
          { f: "IAM Access Analyzer", b: "Finds external/unused access and generates least-privilege policies from activity." }
        ]
      },
      {
        id: "s3-l6", min: 35, title: "Azure and GCP access control",
        summary: "Scopes, role assignments and privileged identity management in the other two clouds.",
        body: `
<h3>Azure RBAC</h3>
<p>Azure resource access is a <strong>role assignment</strong> = <em>security principal</em> + <em>role definition</em> + <em>scope</em>.</p>
<ul><li>Scopes inherit downward: management group → subscription → resource group → resource.</li>
<li>Key built-in roles: <strong>Owner</strong> (everything including granting access), <strong>Contributor</strong> (everything except granting access), <strong>Reader</strong>, <strong>User Access Administrator</strong>.</li>
<li>Prefer assigning roles to groups at the narrowest scope that works.</li>
<li>Remember: Entra <em>directory</em> roles (Global Administrator) are separate from Azure <em>resource</em> roles (Owner). A Global Admin can elevate to User Access Administrator at root scope, so protect it.</li></ul>
<h3>Entra Privileged Identity Management (PIM)</h3>
<p>PIM makes roles <strong>eligible</strong> instead of <strong>active</strong>. Users activate for a few hours with MFA, justification and optional approval. It also runs access reviews on privileged roles and alerts on stale assignments.</p>
<h3>Google Cloud IAM</h3>
<ul><li>An <strong>allow policy</strong> binds <em>principals</em> (users, groups, service accounts, domains) to <em>roles</em> on a resource.</li>
<li>Hierarchy: organization → folders → projects → resources; policies inherit downward.</li>
<li>Role types: <strong>basic</strong> (Owner, Editor, Viewer: too broad for production), <strong>predefined</strong> (fine-grained, use these), <strong>custom</strong>.</li>
<li><strong>Deny policies</strong> and organization policy constraints act as guardrails.</li>
<li>Service account keys are a top risk; prefer attached service accounts and workload identity federation.</li></ul>
<h3>Cross-cloud pattern</h3>
<table><tr><th>Idea</th><th>AWS</th><th>Azure</th><th>GCP</th></tr>
<tr><td>Workforce SSO</td><td>IAM Identity Center</td><td>Entra ID (native)</td><td>Cloud Identity / Workforce Identity Federation</td></tr>
<tr><td>Org guardrails</td><td>SCPs</td><td>Azure Policy, management groups</td><td>Org policies, deny policies</td></tr>
<tr><td>Workload identity</td><td>IAM roles</td><td>Managed identities</td><td>Attached service accounts</td></tr>
<tr><td>JIT admin</td><td>Identity Center + approval tools</td><td>PIM</td><td>Privileged Access Manager</td></tr></table>
`,
        keypoints: ["Azure: principal + role + scope", "Owner vs Contributor: granting access", "PIM: eligible, activate JIT", "GCP: avoid basic roles, avoid SA keys"],
        quiz: [
          { q: "Difference between Azure Owner and Contributor?", o: ["Contributor can't create resources", "Contributor can't grant access to others", "Owner is read-only", "No difference"], a: 1, why: "Only Owner and User Access Administrator can manage role assignments." },
          { q: "In Entra PIM, an 'eligible' assignment means…", o: ["The role is always active", "The user must activate it, just in time", "The user is a guest", "The role is deleted"], a: 1, why: "Eligible roles are activated on demand with controls." },
          { q: "Which GCP role type should you avoid in production?", o: ["Predefined", "Custom", "Basic (Owner/Editor/Viewer)", "Workload"], a: 2, why: "Basic roles grant very broad permissions." }
        ],
        cards: [
          { f: "Azure role assignment", b: "Security principal + role definition + scope." },
          { f: "Entra PIM", b: "Privileged Identity Management: eligible roles, JIT activation with MFA/approval, reviews." },
          { f: "GCP basic roles", b: "Owner, Editor, Viewer: very broad; prefer predefined roles." },
          { f: "Entra directory role vs Azure resource role", b: "Directory roles manage the tenant (Global Admin). Resource roles manage Azure resources (Owner)." }
        ]
      },
      {
        id: "s3-l7", min: 30, title: "Zero Trust and identity threat detection",
        summary: "Never trust, always verify, and watch identities for signs of attack.",
        body: `
<p>Zero Trust drops the idea that anything inside the network is trustworthy. NIST SP 800-207 describes it as protecting <strong>resources</strong>, not network segments, with every access decided per request.</p>
<h3>Core tenets in identity terms</h3>
<ul><li>Every access request is authenticated and authorised, every time, regardless of network location.</li>
<li>Access is granted <strong>per session</strong> with least privilege.</li>
<li>Policy is <strong>dynamic</strong>: identity, device health, behaviour and data sensitivity all count.</li>
<li>Monitor and measure the security posture of all assets continuously.</li></ul>
<h3>The architecture</h3>
<p>A <strong>Policy Engine</strong> and <strong>Policy Administrator</strong> (together the PDP) decide; a <strong>Policy Enforcement Point</strong> sits in front of each resource. Inputs include the IdP, device management (MDM/EDR), threat intelligence, and activity logs. Conditional Access plus an identity-aware proxy is a practical Zero Trust starting point.</p>
<h3>Identity Threat Detection and Response (ITDR)</h3>
<p>Prevention fails sometimes. ITDR watches identity systems for attacks:</p>
<ul><li>Impossible travel, unfamiliar sign-in properties, leaked credentials.</li>
<li>Token replay from a new device or IP after AiTM phishing.</li>
<li>New MFA method registered right after a password reset.</li>
<li>Sudden role assignment, new federation trust, or new app consent with high privileges.</li>
<li>AD attacks: DCSync, Golden Ticket, unusual Kerberos activity.</li></ul>
<p>Response playbooks: revoke sessions and refresh tokens, reset credentials, remove attacker-added MFA methods and app consents, review audit logs for persistence.</p>
<h3>A maturity path</h3>
<ol><li>Strong MFA everywhere, phishing-resistant for admins.</li><li>Device compliance in access decisions.</li>
<li>Least privilege and JIT admin.</li><li>Continuous evaluation and token protection.</li><li>Identity threat detection with automated response.</li></ol>
`,
        keypoints: ["Protect resources, verify per request", "PDP decides, PEP enforces", "Identity + device + context = decision", "ITDR detects token replay, MFA tampering, rogue consents"],
        quiz: [
          { q: "Under Zero Trust, a request from inside the corporate network is…", o: ["Trusted automatically", "Evaluated the same as any other request", "Exempt from MFA", "Logged only"], a: 1, why: "Network location does not grant trust." },
          { q: "Which NIST publication defines Zero Trust Architecture?", o: ["SP 800-63B", "SP 800-207", "SP 800-53", "FIPS 140-3"], a: 1, why: "SP 800-207 is Zero Trust Architecture." },
          { q: "First response to a stolen session token?", o: ["Wait for it to expire", "Revoke sessions/refresh tokens and reset credentials", "Disable MFA", "Delete the app"], a: 1, why: "Revoking sessions invalidates the stolen token's ongoing use." }
        ],
        cards: [
          { f: "NIST SP 800-207", b: "Zero Trust Architecture: per-request, least-privilege, dynamic policy decisions." },
          { f: "Zero Trust PDP components", b: "Policy Engine + Policy Administrator; PEP sits in front of resources." },
          { f: "ITDR", b: "Identity Threat Detection & Response: detecting and responding to attacks on identity systems." },
          { f: "Signs of identity compromise", b: "Impossible travel, new MFA method after reset, sudden role grant, high-privilege app consent." }
        ]
      }
    ],
    assignment: {
      id: "s3-asg", min: 75, title: "Run a quarterly access review",
      interactive: "review",
      brief: "You are the IAM analyst for Lumen Clinic's Q4 review. HR data and entitlements for 12 accounts are below. Decide for each: Keep, Revoke, or Escalate (security issue that needs investigation or an owner decision). The app grades your decisions and explains each one.",
      steps: [
        "Read the HR status, last login and entitlements for every row.",
        "Check for SoD conflicts, leavers, movers with leftover access, dormant accounts, shared and ownerless accounts, and standing admin rights.",
        "Choose Keep, Revoke or Escalate for every row and submit.",
        "Read the explanations for anything you got wrong, then write the remediation plan."
      ],
      deliverables: ["All 12 decisions submitted", "Remediation plan with owners and dates", "One-paragraph summary for the audit committee"],
      reflectPrompt: "Write your remediation plan and audit committee summary here."
    },
    capstone: {
      id: "s3-cap", min: 360, title: "Least-privilege cloud and PAM build",
      brief: "Secure a small multi-cloud footprint the way an IAM engineer would: federated sign-in, least privilege, JIT admin, no stored secrets, and a Zero Trust policy design.",
      milestones: [
        "AWS free tier: lock down the root user (MFA, no keys) and enable IAM Identity Center federated with your Okta or Entra lab tenant.",
        "Create permission sets for ReadOnly, Developer and Admin; write one custom least-privilege policy for an S3 bucket and test it with the policy simulator.",
        "Enable IAM Access Analyzer and fix every external-access finding.",
        "Set up GitHub Actions to deploy to AWS with OIDC federation (no access keys).",
        "Entra: make an admin role eligible-only in PIM (trial licence) or simulate JIT with an approval workflow and an expiring group membership.",
        "Run HashiCorp Vault in dev mode; store an app secret and issue a dynamic database credential.",
        "Write a Zero Trust access design for Lumen Clinic: signals, policies, PEPs, break-glass, and detection rules.",
        "Publish the IaC/policies, screenshots and design doc to your portfolio."
      ],
      rubric: ["No long-lived access keys anywhere", "Admin rights are time-bound", "Every policy follows least privilege with evidence", "Design doc maps controls to Zero Trust tenets"]
    },
    reading: [
      { t: "NIST Identity and Access Management Roadmap", u: "https://www.nist.gov/identity-access-management/identity-and-access-management-roadmap" },
      { t: "Intragen: IAM business case and implementation roadmap", u: "https://www.intragen.com/identity-access-management/business-case-roadmap" },
      { t: "GCA: CyberArk PAM", u: "https://gca.net/partners/cyberark/pam/" },
      { t: "C1: Identity access management roadmap guide", u: "https://www.c1.ai/guides/identity-access-management-roadmap" },
      { t: "NIST SP 800-207 Zero Trust Architecture", u: "https://csrc.nist.gov/pubs/sp/800/207/final" },
      { t: "AWS IAM User Guide", u: "https://docs.aws.amazon.com/IAM/latest/UserGuide/introduction.html" }
    ]
  });

  /* ------------------------------------------------------------------ */
  /* STAGE 4                                                              */
  /* ------------------------------------------------------------------ */
  S.push({
    id: "s4",
    n: 4,
    title: "Career & Certifications",
    tagline: "Turn your skills into a role: a portfolio, the right certifications and a plan.",
    role: "IAM Architect track",
    outcomes: [
      "Describe each IAM role and what it takes to reach it",
      "Choose a certification sequence that fits your target role",
      "Present a portfolio that proves hands-on skill",
      "Answer IAM interview questions with structure",
      "Talk confidently about where identity is heading"
    ],
    lessons: [
      {
        id: "s4-l1", min: 25, title: "IAM roles and the career ladder",
        summary: "From analyst to architect: what each role does day to day.",
        body: `
<table><tr><th>Role</th><th>Typical experience</th><th>Day to day</th></tr>
<tr><td><strong>IAM Analyst</strong></td><td>0–2 years</td><td>Access requests, onboarding/offboarding tickets, running access reviews, AD/Entra administration, reports for audit.</td></tr>
<tr><td><strong>IAM Engineer</strong></td><td>2–5 years</td><td>Builds SSO integrations (SAML/OIDC), provisioning connectors, Conditional Access, scripting, IGA/PAM configuration, troubleshooting.</td></tr>
<tr><td><strong>IAM Consultant / Specialist</strong></td><td>3–7 years</td><td>Deep in one platform (SailPoint, CyberArk, Okta, Entra), leads implementations for clients, workshops requirements.</td></tr>
<tr><td><strong>IAM Architect</strong></td><td>7+ years</td><td>Designs the target identity architecture, chooses platforms, sets standards and roadmaps, aligns with Zero Trust and compliance.</td></tr>
<tr><td><strong>IAM Manager / Lead</strong></td><td>varies</td><td>Runs the programme, budget, metrics, stakeholders and audit relationships.</td></tr></table>
<p>Experience bands are rough; strong portfolios and certifications move people faster.</p>
<h3>Common entry routes</h3>
<ul><li>Helpdesk or service desk → IAM analyst (you already reset passwords and manage groups).</li>
<li>Systems administrator → IAM engineer (AD, scripting, servers).</li>
<li>Developer → CIAM / identity engineer (OAuth, OIDC, SDKs).</li>
<li>Audit / GRC → IGA analyst (access reviews, controls).</li></ul>
<h3>Specialisations</h3>
<p><strong>Workforce IAM</strong> (employees), <strong>CIAM</strong> (customer identity at scale), <strong>IGA</strong>, <strong>PAM</strong>, <strong>cloud identity / CIEM</strong>, <strong>identity threat detection</strong>.</p>
<h3>Skills that separate engineers from analysts</h3>
<p>Protocol depth (you can read a SAML response or JWT), automation (PowerShell/Python/APIs), and the ability to explain a design trade-off to a non-technical owner.</p>
`,
        keypoints: ["Analyst → Engineer → Specialist → Architect", "Helpdesk, sysadmin, developer and GRC are entry routes", "Protocol depth + automation + communication"],
        quiz: [
          { q: "Who typically designs the target identity architecture and platform choices?", o: ["IAM Analyst", "IAM Architect", "Helpdesk", "Auditor"], a: 1, why: "Architects own the target state and standards." },
          { q: "Which background maps most naturally to CIAM work?", o: ["Developer", "Facilities", "Accounts payable", "Legal"], a: 0, why: "CIAM involves OAuth/OIDC integration in customer apps." },
          { q: "Which skill most separates an IAM engineer from an analyst?", o: ["Approving tickets faster", "Protocol depth and automation", "Knowing more acronyms", "Working more hours"], a: 1, why: "Engineers build and troubleshoot integrations and automation." }
        ],
        cards: [
          { f: "IAM Analyst focus", b: "Requests, JML tickets, access reviews, directory admin, audit reports." },
          { f: "IAM Engineer focus", b: "SSO integrations, provisioning, Conditional Access, scripting, IGA/PAM config." },
          { f: "CIAM", b: "Customer Identity & Access Management: sign-up, login and consent for customers at scale." },
          { f: "CIEM", b: "Cloud Infrastructure Entitlement Management: finding and right-sizing cloud permissions." }
        ]
      },
      {
        id: "s4-l2", min: 30, title: "Certification strategy",
        summary: "Which certifications to take, in what order, for which role.",
        body: `
<p>Certifications open interviews; labs and portfolios win them. Pick a short, logical sequence rather than collecting badges.</p>
<h3>Foundational</h3>
<ul><li><strong>CompTIA Security+</strong>: broad security baseline, widely requested by employers and government roles.</li>
<li><strong>Microsoft SC-900</strong>: light introduction to Microsoft security, compliance and identity. Optional warm-up.</li></ul>
<h3>Identity platform (pick your ecosystem)</h3>
<ul><li><strong>Microsoft SC-300</strong>, Identity and Access Administrator Associate: Entra ID users, authentication, Conditional Access, app integration, governance and PIM. The best value cert for most workforce IAM roles.</li>
<li><strong>Okta Certified Professional</strong>, then Administrator and Consultant tiers.</li>
<li><strong>Ping Identity</strong> and <strong>ForgeRock</strong> certifications for CIAM-heavy employers.</li></ul>
<h3>Specialist</h3>
<ul><li><strong>CyberArk</strong> Defender and Sentry (PAM).</li>
<li><strong>SailPoint</strong> certifications for Identity Security Cloud and IdentityIQ (IGA).</li>
<li><strong>AWS</strong> Certified Security – Specialty; <strong>Azure</strong> AZ-500 for cloud identity depth.</li></ul>
<h3>Vendor-neutral identity and senior</h3>
<ul><li><strong>IDPro CIDPRO</strong>: Certified Identity Professional, vendor-neutral identity knowledge.</li>
<li><strong>ISC2 CISSP</strong> later for architect and leadership roles (requires experience).</li></ul>
<h3>Suggested sequences</h3>
<table><tr><th>Target</th><th>Sequence</th></tr>
<tr><td>Workforce IAM, Microsoft shop</td><td>Security+ → SC-300 → AZ-500 or CIDPRO</td></tr>
<tr><td>Okta / SaaS-heavy</td><td>Security+ → Okta Certified Professional → Okta Administrator</td></tr>
<tr><td>PAM specialist</td><td>Security+ → SC-300 → CyberArk Defender → Sentry</td></tr>
<tr><td>IGA specialist</td><td>Security+ → SC-300 → SailPoint certification</td></tr>
<tr><td>Architect</td><td>Any of the above → CIDPRO → CISSP</td></tr></table>
<p class="muted">Exam codes, prices and content change. Always confirm on the vendor's site before booking. See the Certifications tab for study tracks.</p>
`,
        keypoints: ["Security+ for the baseline", "SC-300 is high value for workforce IAM", "Specialise: CyberArk (PAM), SailPoint (IGA), Okta", "CIDPRO and CISSP for senior/architect"],
        quiz: [
          { q: "Which certification focuses on Entra ID identity administration?", o: ["SC-300", "AZ-104", "CISSP", "CCNA"], a: 0, why: "SC-300 is Identity and Access Administrator Associate." },
          { q: "A learner targeting a PAM specialist role should eventually take…", o: ["CyberArk Defender/Sentry", "Okta Developer only", "PMP", "CCNA"], a: 0, why: "CyberArk is the most common enterprise PAM platform." },
          { q: "Which certification is vendor-neutral and identity-specific?", o: ["IDPro CIDPRO", "SC-300", "Okta Professional", "AWS Security Specialty"], a: 0, why: "CIDPRO is from IDPro, the identity professional body." }
        ],
        cards: [
          { f: "SC-300", b: "Microsoft Identity and Access Administrator Associate: Entra ID, auth, CA, apps, governance." },
          { f: "CIDPRO", b: "IDPro's vendor-neutral Certified Identity Professional." },
          { f: "PAM certification path", b: "CyberArk Defender → CyberArk Sentry (after a security baseline)." },
          { f: "IGA certification path", b: "SailPoint certifications for Identity Security Cloud / IdentityIQ." }
        ]
      },
      {
        id: "s4-l3", min: 25, title: "Building a portfolio that gets interviews",
        summary: "Show, don't tell: labs, write-ups and diagrams on GitHub.",
        body: `
<p>Hiring managers see many CVs with the same certifications. A short, well-documented portfolio proves you can do the job.</p>
<h3>What to include</h3>
<ul><li>Your four capstones from this course, each with a README, a diagram and screenshots.</li>
<li>Small scripts: bulk onboarding, dormant account report, SCIM client, JWT validator.</li>
<li>A troubleshooting write-up: a real SSO error you broke and fixed, step by step.</li>
<li>One design document: e.g. "Zero Trust access for a 60-person clinic".</li></ul>
<h3>README template that works</h3>
<ol><li><strong>Problem</strong>: one paragraph on the business need.</li>
<li><strong>Architecture</strong>: a diagram (draw.io, Excalidraw, Mermaid).</li>
<li><strong>What I built</strong>: steps and key configuration.</li><li><strong>Security decisions</strong> and trade-offs.</li>
<li><strong>Proof</strong>: screenshots, logs (redacted).</li><li><strong>What I would do next</strong>.</li></ol>
<h3>Hygiene</h3>
<ul><li>Never commit secrets, tenant IDs tied to real orgs, or personal data. Use fictional companies.</li>
<li>Add a secret scanner to your repo.</li><li>Pin the repo on your GitHub profile and link it on LinkedIn and your CV.</li></ul>
<h3>CV bullets with impact</h3>
<p>Use action, scope and result: <em>"Automated joiner/mover/leaver for 10 test identities across AD and Entra ID using PowerShell and Graph, cutting manual steps from 14 to 0 and logging every change."</em></p>
`,
        keypoints: ["Capstones + scripts + troubleshooting + design doc", "README: problem, architecture, build, decisions, proof, next", "No secrets, fictional data", "Bullets: action, scope, result"],
        quiz: [
          { q: "Which is the strongest portfolio item?", o: ["A list of certifications", "A documented lab with diagram, decisions and proof", "A screenshot of a course certificate", "A blank repo"], a: 1, why: "It demonstrates real, explainable hands-on skill." },
          { q: "What must never be in your portfolio repo?", o: ["Diagrams", "Secrets and real personal data", "README files", "Scripts"], a: 1, why: "Leaking secrets or PII undermines the very skill you are showing." },
          { q: "A good CV bullet contains…", o: ["Only tool names", "Action, scope and result", "Your hobbies", "Every acronym you know"], a: 1, why: "Impact-driven bullets show what changed because of you." }
        ],
        cards: [
          { f: "Portfolio README sections", b: "Problem, architecture diagram, what I built, security decisions, proof, next steps." },
          { f: "Impact bullet formula", b: "Action + scope + measurable result." },
          { f: "Portfolio hygiene", b: "Fictional data, no secrets, secret scanner, pinned and linked repo." }
        ]
      },
      {
        id: "s4-l4", min: 30, title: "Interview preparation",
        summary: "The questions you will be asked and how to answer them with structure.",
        body: `
<h3>Technical questions you should be able to whiteboard</h3>
<ul><li>Walk me through what happens when a user logs in to an app with SAML. Now with OIDC.</li>
<li>Difference between OAuth and OIDC? Between an ID token and an access token?</li>
<li>How would you automate leavers? What happens to their mailbox, files and sessions?</li>
<li>How do you prevent and detect SoD violations?</li>
<li>A user gets a SAML "invalid audience" error. How do you troubleshoot?</li>
<li>How would you secure Domain Admins? Explain tiering and PAM.</li>
<li>Explain AWS policy evaluation with an explicit deny in an SCP.</li>
<li>Which MFA methods are phishing-resistant and why?</li>
<li>How would you roll out Conditional Access without locking people out?</li>
<li>How do you manage service accounts and API keys?</li></ul>
<h3>Scenario answers: use a structure</h3>
<p>For troubleshooting: <strong>clarify → reproduce → isolate (which side: IdP, SP, network, user) → check logs → fix → prevent recurrence</strong>.</p>
<p>For behavioural questions use <strong>STAR</strong>: Situation, Task, Action, Result. Your capstones are ready-made STAR stories.</p>
<h3>Questions to ask them</h3>
<ul><li>Which IdP, IGA and PAM platforms do you run, and what is next on the roadmap?</li>
<li>How is joiner/mover/leaver driven today, and how long does a leaver take?</li>
<li>What did your last audit find about access?</li></ul>
<p>Practise answers out loud. Record yourself, then use the assignment for this stage to write your answers down.</p>
`,
        keypoints: ["Whiteboard SAML and OIDC flows", "Troubleshoot: clarify, reproduce, isolate, logs, fix, prevent", "STAR for behavioural", "Ask about their platforms and audits"],
        quiz: [
          { q: "What does STAR stand for?", o: ["Scope, Test, Audit, Report", "Situation, Task, Action, Result", "Start, Try, Assess, Repeat", "Security, Trust, Access, Risk"], a: 1, why: "STAR structures behavioural answers." },
          { q: "First step troubleshooting a reported SSO failure?", o: ["Rotate all certificates", "Clarify the symptom and reproduce it", "Disable MFA", "Reinstall the app"], a: 1, why: "You cannot fix what you have not confirmed." },
          { q: "Good question to ask an interviewer?", o: ["What is the salary of your CEO?", "How long does a leaver take today and how is it triggered?", "Can I skip on-call?", "Is MFA optional?"], a: 1, why: "It shows you understand the core of IAM operations." }
        ],
        cards: [
          { f: "STAR", b: "Situation, Task, Action, Result." },
          { f: "SSO troubleshooting sequence", b: "Clarify → reproduce → isolate side → read logs → fix → prevent recurrence." },
          { f: "Interview: OAuth vs OIDC", b: "OAuth delegates API access (access token). OIDC adds login (ID token) on top." }
        ]
      },
      {
        id: "s4-l5", min: 25, title: "Where identity is heading",
        summary: "Trends that will shape the next five years of your career.",
        body: `
<ul>
<li><strong>Passwordless by default</strong>: passkeys for workforce and customers, phishing-resistant MFA mandated for admins and in regulation.</li>
<li><strong>Identity threat detection and response</strong>: identity is the most attacked surface, so SOC and IAM teams are merging their work.</li>
<li><strong>Non-human and AI agent identity</strong>: agents acting for users need their own identities, scoped delegation (OAuth token exchange, on-behalf-of), audit trails and kill switches.</li>
<li><strong>Cloud entitlement management (CIEM)</strong>: right-sizing thousands of cloud permissions with usage data.</li>
<li><strong>Identity security posture management (ISPM)</strong>: continuously scanning IdP and directory configuration for risky settings.</li>
<li><strong>Convergence</strong>: IGA, PAM and access management platforms are merging into "identity security" suites.</li>
<li><strong>Decentralised identity and verifiable credentials</strong>: wallets holding signed credentials (driver's licence, employee badge); the EU Digital Identity Wallet is driving adoption.</li>
<li><strong>Continuous access evaluation and shared signals</strong>: IdPs and apps exchange events (CAEP/RISC through the OpenID Shared Signals Framework) so a revoked session dies everywhere quickly.</li>
<li><strong>Policy as code</strong>: authorization rules in OPA/Rego, Cedar or OpenFGA, tested and versioned like software.</li>
</ul>
<h3>How to stay current</h3>
<p>Follow IDPro, the OpenID Foundation, vendor blogs, Identiverse and Gartner IAM summit talks, and communities like r/IdentityManagement. Rebuild one lab a quarter with a new feature.</p>
`,
        keypoints: ["Passkeys and phishing-resistant MFA everywhere", "ITDR and ISPM", "AI agents need identities and delegation", "Verifiable credentials and shared signals", "Policy as code"],
        quiz: [
          { q: "Why do AI agents create new IAM challenges?", o: ["They cannot use HTTPS", "They act on behalf of users and need scoped, auditable delegated identity", "They only use SMS MFA", "They replace directories"], a: 1, why: "Agents need their own identity, limited delegation and audit." },
          { q: "CAEP and RISC are part of which effort?", o: ["SCIM 3", "OpenID Shared Signals Framework", "SAML 3.0", "Kerberos v6"], a: 1, why: "They share security events between IdPs and apps." },
          { q: "Policy as code tools include…", o: ["OPA/Rego, Cedar, OpenFGA", "Excel macros", "SMTP", "LDAP referrals"], a: 0, why: "These express authorization as versioned, testable code." }
        ],
        cards: [
          { f: "ISPM", b: "Identity Security Posture Management: continuous scanning of identity config for risk." },
          { f: "Shared Signals (CAEP/RISC)", b: "OpenID standards for IdPs and apps to exchange session and risk events in near real time." },
          { f: "Verifiable credential", b: "Cryptographically signed claim held in a user's wallet and presented to verifiers." },
          { f: "Policy as code", b: "Authorization rules as versioned, tested code: OPA/Rego, Cedar, OpenFGA." }
        ]
      }
    ],
    assignment: {
      id: "s4-asg", min: 90, title: "Career plan and interview drill",
      brief: "Turn the course into a job plan. Pick a target role, a certification sequence and dates, and write out answers to five interview questions.",
      steps: [
        "Choose your target role for the next 12 months and write why.",
        "Choose your certification sequence with target exam dates.",
        "Rewrite 4 CV bullets using action, scope and result from your capstones.",
        "Write STAR answers for: a time you automated something, a time you fixed an access problem, and a time you pushed back on a risky request.",
        "Write whiteboard answers for: SAML vs OIDC login flow, and AWS policy evaluation."
      ],
      deliverables: ["12-month role target", "Certification plan with dates", "4 CV bullets", "3 STAR stories", "2 technical answers"],
      reflectPrompt: "Write your plan, bullets and answers here. They stay on this device."
    },
    capstone: {
      id: "s4-cap", min: 300, title: "Portfolio and enterprise IAM architecture",
      brief: "Bring everything together: a reference IAM architecture for Lumen Clinic and a polished portfolio that links all four capstones.",
      milestones: [
        "Draw the target architecture: HR source, IGA, directories, IdP, MFA, PAM, cloud accounts, apps, logging/ITDR.",
        "Write a 2-page architecture decision record covering platform choices, protocols, lifecycle, governance and Zero Trust controls.",
        "Write a 12-month implementation roadmap with phases, risks and success metrics.",
        "Clean up all four capstone repos with consistent READMEs and diagrams.",
        "Create a portfolio landing page (GitHub profile README or a simple site) linking everything.",
        "Update your CV and LinkedIn with the new bullets and projects.",
        "Book your first certification exam.",
        "Do one mock interview with a peer or record yourself answering 5 questions."
      ],
      rubric: ["Architecture covers all four pillars", "Roadmap is phased and measurable", "Portfolio is public and secret-free", "An exam is booked"]
    },
    reading: [
      { t: "IAM for Beginners career roadmap", u: "https://iamforbeginners.com/identity-and-access-management-a-complete-beginners-career-roadmap/" },
      { t: "Ravi Chhetri: Ultimate IAM Roadmap 2026 (LinkedIn)", u: "https://www.linkedin.com/posts/ravi-chhetri_ultimate-iam-roadmap-2026-complete-guide-activity-7467625640179961856-yBI1" },
      { t: "Video: IAM career progression", u: "https://www.youtube.com/watch?v=a5fRhwKh4YE&t=722" },
      { t: "IAM Roadmap: careers and certifications", u: "https://iamroadmap.com/" },
      { t: "IDPro: the professional organisation for identity", u: "https://idpro.org/" }
    ]
  });

  /* ------------------------------------------------------------------ */
  /* ACCESS REVIEW DATASET (Stage 3 assignment)                          */
  /* ------------------------------------------------------------------ */
  const REVIEW = [
    { id: "r1", user: "ava.patel", dept: "Nursing", hr: "Active", last: "2 days ago", ent: "EHR: Read/Write · Patient Portal: Nurse", ans: "keep", why: "Access matches the Nursing role and is actively used." },
    { id: "r2", user: "ben.okafor", dept: "Finance (AP clerk)", hr: "Active", last: "1 day ago", ent: "ERP: Create Vendor · ERP: Approve Payments", ans: "revoke", why: "SoD conflict. A clerk who creates vendors must not approve payments. Revoke Approve Payments." },
    { id: "r3", user: "carla.ruiz", dept: "HR", hr: "Terminated 14 Oct", last: "3 days ago", ent: "HRIS: Admin · VPN", ans: "escalate", why: "Logins after termination point to misuse or a compromised account. Disable now and open a security incident." },
    { id: "r4", user: "svc-backup", dept: "IT (service account)", hr: "No owner", last: "200 days ago", ent: "AD: Domain Admins", ans: "escalate", why: "Ownerless, dormant service account in Domain Admins. Find an owner, move it into PAM or remove it. Needs investigation, not a quiet delete that could break backups." },
    { id: "r5", user: "dan.kim", dept: "Marketing (moved from Finance in Aug)", hr: "Active", last: "1 day ago", ent: "Marketing CMS: Editor · ERP: Approve Payments", ans: "revoke", why: "Mover privilege creep. Approve Payments belongs to his old Finance job." },
    { id: "r6", user: "eli.novak", dept: "IT Helpdesk", hr: "Active", last: "today", ent: "Entra: Helpdesk Administrator · AD: Reset password (Staff OU)", ans: "keep", why: "Scoped helpdesk rights that match the job." },
    { id: "r7", user: "fatima.zahra", dept: "Contractor", hr: "Contract ended 30 Sep", last: "60 days ago", ent: "VPN · Projects share: Modify", ans: "revoke", why: "Contract ended. Leaver access must be removed." },
    { id: "r8", user: "george.liu", dept: "Nursing", hr: "Active", last: "410 days ago", ent: "EHR: Read/Write", ans: "revoke", why: "Dormant for over a year. Policy disables access after 90 days of no use; he can re-request if he returns." },
    { id: "r9", user: "hana.sato", dept: "Engineering", hr: "Active", last: "1 day ago", ent: "AWS: AdministratorAccess (permanent)", ans: "revoke", why: "Standing admin breaks least privilege. Revoke the permanent grant and give JIT elevation through PAM or Identity Center." },
    { id: "r10", user: "ivan.petrov", dept: "Finance (manager)", hr: "Active", last: "today", ent: "ERP: Approve Payments", ans: "keep", why: "Approver without create-vendor rights. This is the intended split." },
    { id: "r11", user: "frontdesk-shared", dept: "Front Desk (shared login)", hr: "n/a", last: "today", ent: "EHR: Read", ans: "escalate", why: "Shared account destroys accountability on patient data. Escalate to the owner to replace it with named accounts." },
    { id: "r12", user: "julia.mendes", dept: "Nursing manager", hr: "Active", last: "today", ent: "EHR: Read/Write · Patient Portal: Nurse · Access Review: Approver", ans: "keep", why: "Matches the nursing manager role." }
  ];

  /* ------------------------------------------------------------------ */
  /* HANDS-ON LABS                                                        */
  /* ------------------------------------------------------------------ */
  const LABS = [
    {
      id: "lab-ad", title: "Active Directory home lab", stage: 1, time: "3–4 h", cost: "Free (evaluation licence)",
      what: "A domain controller in a VM to practise OUs, groups, GPO and PowerShell.",
      steps: [
        "Install VirtualBox, Hyper-V or VMware Workstation Player.",
        "Download the Windows Server evaluation ISO from the Microsoft Evaluation Center and create a VM (2 vCPU, 4 GB RAM).",
        "Set a static IP, rename the server DC01, install the AD DS role and promote it to a new forest (lumen.local).",
        "Create OUs: Staff/Nursing, Staff/Finance, Staff/IT, Disabled, Service Accounts.",
        "Create global groups per department and a domain local group for a file share; apply AGDLP.",
        "Run the bulk onboarding script from Lesson 1.7 with a 10-row CSV.",
        "Snapshot the VM so you can break and restore it."
      ],
      link: "https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/active-directory-domain-services"
    },
    {
      id: "lab-ldap", title: "OpenLDAP in Docker (no Windows needed)", stage: 1, time: "1–2 h", cost: "Free",
      what: "Practise DNs, LDIF and LDAP search filters on any machine.",
      steps: [
        "Install Docker Desktop or Docker Engine.",
        "Run an OpenLDAP container (for example the bitnami/openldap image) with an admin password and base DN dc=lumen,dc=local.",
        "Write an LDIF file with ou=Staff, two departments and five users; load it with ldapadd.",
        "Query with ldapsearch: all users, users in one department, users missing an email.",
        "Repeat the queries from Python with the ldap3 library."
      ],
      link: "https://www.openldap.org/doc/admin26/"
    },
    {
      id: "lab-entra", title: "Microsoft Entra ID tenant", stage: 2, time: "2–3 h", cost: "Free tier; P2 trial for PIM",
      what: "Users, groups, app registrations, SSO and Conditional Access in the cloud.",
      steps: [
        "Create a free Azure account (this creates an Entra tenant), or use the Microsoft 365 Developer Program if you qualify.",
        "Create two break-glass accounts first and store their credentials safely.",
        "Create users and a dynamic group (department equals Nursing).",
        "Register an app for OIDC and add an enterprise app from the gallery for SAML.",
        "Activate a Entra ID P2 trial if available; build Conditional Access policies in report-only mode, then enforce.",
        "Make a directory role eligible in PIM and activate it with justification.",
        "Read the sign-in logs and audit logs for each step."
      ],
      link: "https://learn.microsoft.com/en-us/entra/fundamentals/"
    },
    {
      id: "lab-okta", title: "Okta Integrator Free Plan", stage: 2, time: "2 h", cost: "Free",
      what: "A free Okta org for developers to practise SSO, MFA policies and provisioning.",
      steps: [
        "Sign up for a free Okta Integrator account on the Okta developer site.",
        "Create groups and users; set up an authentication policy that requires MFA.",
        "Add an OIDC web app and run Okta's sample app against it.",
        "Add a SAML app and test with a SAML test SP.",
        "Enrol Okta Verify and a FIDO2/passkey authenticator; compare the user experience.",
        "Explore the System Log for each login."
      ],
      link: "https://developer.okta.com/"
    },
    {
      id: "lab-keycloak", title: "Keycloak identity provider", stage: 2, time: "2–3 h", cost: "Free, open source",
      what: "Run your own IdP locally: realms, clients, flows, MFA, federation.",
      steps: [
        "Start Keycloak in dev mode: docker run -p 8080:8080 -e KC_BOOTSTRAP_ADMIN_USERNAME=admin -e KC_BOOTSTRAP_ADMIN_PASSWORD=change-me quay.io/keycloak/keycloak:26.0.7 start-dev",
        "Open http://localhost:8080, create realm 'lumen', users and groups.",
        "Create an OIDC client with standard flow and PKCE; test with the Keycloak account console or a sample app.",
        "Create a SAML client and export the IdP metadata.",
        "Configure required actions for OTP and WebAuthn; build a custom authentication flow.",
        "Open http://localhost:8080/realms/lumen/.well-known/openid-configuration and find the jwks_uri."
      ],
      link: "https://www.keycloak.org/getting-started/getting-started-docker"
    },
    {
      id: "lab-aws", title: "AWS IAM and Identity Center", stage: 3, time: "3 h", cost: "Free tier (watch for billable services)",
      what: "Least-privilege policies, roles, federation and guardrails.",
      steps: [
        "Create an AWS account; enable MFA on root and set a billing alarm.",
        "Enable AWS Organizations and IAM Identity Center; connect your Okta or Entra lab as the identity source.",
        "Create permission sets and assign groups to accounts.",
        "Write a custom S3 policy with a condition and test it in the IAM policy simulator.",
        "Add an SCP that denies leaving the organization and disabling CloudTrail.",
        "Enable IAM Access Analyzer and review findings.",
        "Configure GitHub Actions OIDC federation to assume a deployment role."
      ],
      link: "https://docs.aws.amazon.com/IAM/latest/UserGuide/introduction.html"
    },
    {
      id: "lab-vault", title: "HashiCorp Vault secrets", stage: 3, time: "1–2 h", cost: "Free",
      what: "Store secrets, issue dynamic credentials and use short-lived tokens.",
      steps: [
        "Run Vault in dev mode with Docker (never use dev mode in production).",
        "Enable the KV v2 engine; write and read an app secret.",
        "Create a policy that allows read on one path only, and a token bound to it.",
        "Enable the database secrets engine against a Postgres container and issue a dynamic credential.",
        "Watch the credential expire and confirm the database user is removed."
      ],
      link: "https://developer.hashicorp.com/vault/tutorials/get-started"
    },
    {
      id: "lab-scim", title: "SCIM provisioning by hand", stage: 1, time: "1 h", cost: "Free",
      what: "Understand provisioning by sending SCIM calls yourself.",
      steps: [
        "Use a SCIM test server or Okta's SCIM sample, or a mock API tool.",
        "POST /Users to create a user with userName, name and emails.",
        "GET /Users?filter=userName eq \"ava.patel\" to look them up.",
        "PATCH the user with active: false to deprovision.",
        "Connect the SCIM endpoint as a provisioning target in Okta or Entra and watch the calls arrive."
      ],
      link: "https://scim.cloud/"
    }
  ];

  /* ------------------------------------------------------------------ */
  /* CERTIFICATION TRACKS                                                 */
  /* ------------------------------------------------------------------ */
  const CERTS = [
    {
      id: "c-secplus", name: "CompTIA Security+", vendor: "CompTIA", level: "Foundational", after: "s1",
      covers: ["General security concepts", "Threats, vulnerabilities and mitigations", "Security architecture", "Security operations", "Security programme management and oversight"],
      plan: ["Weeks 1–2: concepts and threats; map to Stage 1 lessons", "Weeks 3–4: architecture and identity topics (Stages 1–2)", "Weeks 5–6: operations, incident response, governance", "Week 7: two full practice exams, review every wrong answer", "Week 8: book and sit the exam"],
      lessons: ["s1-l1", "s1-l2", "s1-l3", "s1-l4", "s2-l1"],
      link: "https://www.comptia.org/certifications/security"
    },
    {
      id: "c-sc300", name: "Microsoft SC-300", vendor: "Microsoft", level: "Associate", after: "s2",
      covers: ["Implement and manage user identities", "Implement authentication and access management (MFA, Conditional Access)", "Plan and implement workload identities and app access", "Plan and automate identity governance (access reviews, entitlement management, PIM)"],
      plan: ["Weeks 1–2: Entra users, groups, hybrid sync in your tenant", "Weeks 3–4: authentication methods, Conditional Access, Identity Protection", "Week 5: app registrations, enterprise apps, SSO, managed identities", "Week 6: entitlement management, access reviews, PIM", "Week 7: Microsoft Learn practice assessment, then book"],
      lessons: ["s1-l6", "s2-l3", "s2-l7", "s3-l2", "s3-l6"],
      link: "https://learn.microsoft.com/en-us/credentials/certifications/identity-and-access-administrator/"
    },
    {
      id: "c-okta", name: "Okta Certified Professional", vendor: "Okta", level: "Professional", after: "s2",
      covers: ["Okta org basics, users and groups", "Authentication policies and MFA", "SSO with SAML and OIDC apps", "Provisioning and lifecycle", "Directory integration"],
      plan: ["Week 1: Okta Integrator org, users, groups, admin roles", "Week 2: policies, authenticators, sign-on rules", "Week 3: app integrations and provisioning", "Week 4: Okta Learning practice and exam"],
      lessons: ["s2-l1", "s2-l3", "s2-l4", "s2-l6", "s1-l5"],
      link: "https://www.okta.com/services/training/"
    },
    {
      id: "c-cyberark", name: "CyberArk Defender / Sentry (PAM)", vendor: "CyberArk", level: "Specialist", after: "s3",
      covers: ["Vault architecture and safes", "Account onboarding and password rotation (CPM)", "Session management and recording (PSM)", "Access control, auditing and reporting", "Installation and configuration (Sentry)"],
      plan: ["Weeks 1–2: PAM concepts (Lesson 3.3) and CyberArk University free content", "Weeks 3–4: lab with a trial or training environment", "Weeks 5–6: Defender practice; later Sentry for implementation depth"],
      lessons: ["s3-l3", "s3-l4"],
      link: "https://www.cyberark.com/services-support/technical-education/"
    },
    {
      id: "c-sailpoint", name: "SailPoint certifications (IGA)", vendor: "SailPoint", level: "Specialist", after: "s3",
      covers: ["Identity Security Cloud / IdentityIQ concepts", "Sources, connectors, aggregation and correlation", "Roles, access profiles and lifecycle states", "Certifications and SoD policies", "Workflows and reporting"],
      plan: ["Weeks 1–2: IGA lessons 3.1–3.2 and SailPoint free learning paths", "Weeks 3–5: hands-on through a partner or employer sandbox", "Week 6: practice and exam"],
      lessons: ["s3-l1", "s3-l2", "s1-l5"],
      link: "https://www.sailpoint.com/services/education"
    },
    {
      id: "c-cidpro", name: "IDPro CIDPRO", vendor: "IDPro", level: "Vendor-neutral", after: "s4",
      covers: ["Identity fundamentals and terminology", "Lifecycle and governance", "Authentication and federation standards", "Authorization models", "Identity architecture and operations"],
      plan: ["Weeks 1–3: IDPro Body of Knowledge reading", "Weeks 4–5: map each topic to your capstones", "Week 6: practice questions and exam"],
      lessons: ["s1-l3", "s2-l5", "s3-l7", "s4-l5"],
      link: "https://idpro.org/"
    }
  ];

  /* ------------------------------------------------------------------ */
  /* SOURCES (the learner's own list, cited as further reading)          */
  /* ------------------------------------------------------------------ */
  const SOURCES = [
    { t: "IAM Roadmap", u: "https://iamroadmap.com/", d: "Career paths, certifications and learning tools." },
    { t: "IAM for Beginners: complete beginner's career roadmap", u: "https://iamforbeginners.com/identity-and-access-management-a-complete-beginners-career-roadmap/", d: "Step-by-step career guidance." },
    { t: "C1: Identity access management roadmap", u: "https://www.c1.ai/guides/identity-access-management-roadmap", d: "Programme roadmap guide." },
    { t: "r/IdentityManagement: career roadmap and suggested labs", u: "https://www.reddit.com/r/IdentityManagement/comments/1qjxwx7/career_roadmap_in_iam_identity_suggested_labs_and/", d: "Community lab ideas." },
    { t: "Yogesh Kumar: IAM roadmap (LinkedIn)", u: "https://www.linkedin.com/posts/yogesh-kumar-4b673033_iam-cybersecurity-identitysecurity-activity-7457480515118321664-aX0d", d: "Roadmap overview post." },
    { t: "Ravi Chhetri: Ultimate IAM Roadmap 2026 (LinkedIn)", u: "https://www.linkedin.com/posts/ravi-chhetri_ultimate-iam-roadmap-2026-complete-guide-activity-7467625640179961856-yBI1", d: "Career and certification guide." },
    { t: "Argus by Genix: IAM trends for 2025", u: "https://argusbygenix.com/the-roadmap-for-the-future-of-identity-access-management-key-iam-trends-for-2025/", d: "Industry trends." },
    { t: "NIST Identity and Access Management Roadmap", u: "https://www.nist.gov/identity-access-management/identity-and-access-management-roadmap", d: "Standards and research priorities." },
    { t: "Intragen: IAM business case and implementation roadmap", u: "https://www.intragen.com/identity-access-management/business-case-roadmap", d: "Enterprise business case." },
    { t: "GCA: CyberArk PAM", u: "https://gca.net/partners/cyberark/pam/", d: "PAM overview." },
    { t: "Video: IAM foundations", u: "https://www.youtube.com/watch?v=K4EQBw9X0GA", d: "YouTube." },
    { t: "Video: authentication and federation", u: "https://www.youtube.com/watch?v=_goZxaKCkCI&t=10", d: "YouTube." },
    { t: "Video: IAM career progression", u: "https://www.youtube.com/watch?v=a5fRhwKh4YE&t=722", d: "YouTube." }
  ];
  const STANDARDS = [
    { t: "NIST SP 800-63B Digital Identity Guidelines", u: "https://pages.nist.gov/800-63-3/sp800-63b.html" },
    { t: "NIST SP 800-207 Zero Trust Architecture", u: "https://csrc.nist.gov/pubs/sp/800/207/final" },
    { t: "RFC 6749 OAuth 2.0", u: "https://datatracker.ietf.org/doc/html/rfc6749" },
    { t: "RFC 7636 PKCE", u: "https://datatracker.ietf.org/doc/html/rfc7636" },
    { t: "RFC 7519 JSON Web Token", u: "https://datatracker.ietf.org/doc/html/rfc7519" },
    { t: "RFC 9700 OAuth 2.0 Security BCP", u: "https://datatracker.ietf.org/doc/html/rfc9700" },
    { t: "OpenID Connect Core 1.0", u: "https://openid.net/specs/openid-connect-core-1_0.html" },
    { t: "OWASP Cheat Sheet Series", u: "https://cheatsheetseries.owasp.org/" },
    { t: "passkeys.dev", u: "https://passkeys.dev/" }
  ];

  return { stages: S, review: REVIEW, labs: LABS, certs: CERTS, sources: SOURCES, standards: STANDARDS };
})();
