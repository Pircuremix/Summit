"""Original decision variants. Bind presentation to existing answer identities."""
import education

# Each action is paired with its original concept. Never rely on dictionary order.
DECISIONS = {
3: ("Engineers have tested every affordable safeguard. The remaining outage exposure is within an approved delegation. Who should formally decide whether to accept it?",
     {"Risk owner":"The business leader accountable for the exposure","Control operator":"The technician performing the daily checks","Custodian":"The administrator maintaining the affected records","Assessor":"The specialist who evaluated the safeguards"}),
7: ("Executive policy requires secure laptops. Auditors need a binding list of settings against which to check compliance. What should the security manager publish?",
    {"Standard":"A mandatory endpoint configuration standard","Policy":"An enterprise statement of security intent","Guideline":"A set of recommended laptop hardening practices","Exception record":"A documented deviation for a particular laptop"}),
8: ("Finance can fund recovery for one service this quarter. Management needs to compare the effects of interrupted payroll and order processing over time. Which work should it commission FIRST?",
    {"Business impact analysis":"Map each service’s dependencies and time-sensitive losses","Threat assessment":"Estimate the likelihood of each disruptive event","Gap analysis":"Compare current capabilities against a target framework","Control assessment":"Test the effectiveness of existing safeguards"}),
12: ("A proposed service introduces an unacceptable disclosure risk. The board requires eliminating the activity that creates the exposure. Which recommendation BEST satisfies that direction?",
     {"Avoidance":"Cancel the proposed service before launch","Mitigation":"Limit the service to a smaller set of records","Transfer":"Purchase coverage for disclosure response costs","Escalation":"Refer the exposure to a higher decision authority"}),
13: ("A field device cannot support the mandated safeguard. Policy permits a documented substitute with equivalent protection. Which proposal BEST meets the exception criteria?",
     {"Compensating control":"Demonstrate equivalent protection through an alternate mechanism","Preventive control":"Add a barrier that blocks one identified misuse path","Detective control":"Review device alerts for unusual activity each morning","Corrective control":"Restore affected devices from a trusted configuration"}),
17: ("A new research dataset contains commercially sensitive results. Who should determine its classification based on potential harm to the business?",
     {"Data owner":"The executive accountable for the dataset","Data steward":"The specialist maintaining data quality rules","System administrator":"The engineer managing the storage service","Data subject":"An individual described in the records"}),
22: ("An age-check service can verify eligibility without collecting a date of birth. Which design BEST reduces personal information collected at the outset?",
     {"Data minimization":"Request a verified eligibility flag instead of a birth date","Transparency":"Explain the reasons for collecting a birth date","Accuracy":"Compare the birth date with an authoritative record","Storage limitation":"Delete the birth date immediately after verification"}),
30: ("An office baseline calls for a local screen lock. A newly acquired sensor has no display but supports remote management. What should the security architect do FIRST?",
     {"Tailoring":"Adapt the requirement to relevant interfaces and document why","Implementation":"Deploy the office configuration to the sensor fleet","System authorization":"Request approval to operate under the unmodified baseline","Continuous monitoring":"Track compliance with the existing screen lock rule"}),
54: ("An employee left yesterday. The central account is disabled, yet the physical access log shows a successful entry today using the former employee’s card. Which action MOST directly closes this gap?",
     {"Badge revocation":"Invalidate the credential on the door controllers","Directory disablement":"Repeat the corporate directory deactivation","Certificate renewal":"Replace the workstation authentication certificate","Password reset":"Rotate the former employee’s account password"}),
60: ("A clinic requires each decision to consider current device health, shift times and the clinician’s patient assignment. Which design BEST implements that requirement?",
     {"ABAC":"Evaluate user, resource and environmental attributes per request","RBAC":"Assign fixed permissions according to clinical job title","DAC":"Let record owners grant permissions to individual clinicians","Capability-based access":"Issue a bearer token valid for the entire month"}),
66: ("A contract requires an assurance opinion from outside the organization by someone independent of operations. Which engagement BEST meets the requirement?",
     {"External audit":"Commission a qualified independent audit firm","Peer review":"Have a neighboring operations team examine the process","Management review":"Ask the service director to certify the controls","Internal audit":"Assign the audit staff reporting to the board"}),
68: ("An auditor must select terminated accounts randomly and guarantee that every region is represented. Which sampling plan meets BOTH requirements?",
     {"Stratified sampling":"Draw a random sample within each region","Simple random sampling":"Draw randomly from the combined directory","Systematic sampling":"Take every tenth account from a global list","Judgmental sampling":"Select the highest-risk accounts in each region"}),
69: ("An assessor needs direct evidence of how an operator handles a backup during a normal shift without taking over the task. Which method is BEST?",
     {"Observation":"Watch the operator carry out the next scheduled run","Inquiry":"Interview the operator about the normal sequence","Inspection":"Examine reports from the previous month","Reperformance":"Execute the backup independently in a test environment"}),
81: ("A vault must remain closed unless two authorized staff members are present at the moment it opens. Which control BEST enforces that constraint?",
     {"Two-person integrity":"Require simultaneous use of two individual credentials","Separation of duties":"Separate the approval of access from issuing a badge","Need to know":"Restrict eligibility to staff with a current business need","Supervision":"Have a supervisor review access logs after each shift"}),
87: ("A transaction service must lose no more than 15 minutes of committed records after an outage. Which measure should the recovery team validate?",
     {"RPO":"The age of the latest recoverable transaction at failure","RTO":"The interval allowed for service restoration","MTBF":"The average operating time between failures","MTTR":"The average time needed to repair failed components"}),
91: ("A sponsor asks for secure access to a new portal. Before design begins, which action BEST makes this expectation verifiable?",
     {"Security requirements":"Specify measurable access conditions and acceptance tests","Implementation phase":"Build the portal’s access enforcement component","Maintenance phase":"Schedule periodic updates after deployment","Retirement phase":"Plan for removing obsolete user records at closure"}),
}


def refresh(days, bank):
    for d in days:
        n = d['day']
        terms = dict(d['terms'])
        d['legacyCode'] = d['finalCode']
        for q in [*(bank[f'{n}.{i}'] for i in range(14)), d['final']]:
            raw = q['answer']
            q["form"] = "retrieval" if q["kind"] == "Recall" else "scenario"
            term = raw if raw in terms else q['choices'][raw]
            example = d['coach']['examples'][term]
            if q['kind'] == 'Recall':
                # Keep the definition as the discriminating fact. Cues alone can be ambiguous.
                old = q['stem']
                if raw in terms:
                    cue = old.removeprefix('Which concept best matches this description? ')
                    if cue != old:
                        example = {'3.2':'an employee giving the board independent assurance',
                                   '66.4':'a function accountable to the audit committee',
                                   '46.4':'a switch configured to duplicate selected frames',
                                   '48.3':'a dedicated device inserted on a link to feed a monitor',
                                   '24.1':'ordinary logical overwrite on supported media',
                                   '41.3':'one sender reaching all local hosts'}.get(q['id'], example)
                        q['stem'] = f'“{example}” and “{cue}” — which concept BEST fits both clues?'
                elif old.startswith('Which description best fits '):
                    q['stem'] = f'Which statement BEST describes {term}?'
                d.setdefault('revisedCues', {})[q['id']] = q['stem']
                q['why'] = f'{term} — {terms[term]}. In context, look for this clue: {example}.'
            else:
                q['stem'] = SCENARIOS.get(q['id'], q['stem'])
                if q['id'] == '40.10':
                    d['case'] = q['stem']
                if n in DECISIONS and q['id'] == f'{n}.10':
                    q['stem'], q['labels'] = DECISIONS[n]
                    q["form"] = "action"
                    if set(q['labels']) != set(q['choices']):
                        raise ValueError('Decision identity changed ' + q['id'])
                    d['case'] = q['stem']
                q['why'] = f"{q['why']} Decision rule · {term} — {terms[term]}."
        d['finalCode'] = education.revision(d['final'])[:16]


SCENARIOS = {
    '40.10': 'A branch gateway chooses a next hop using a destination IP prefix. Which OSI layer is responsible for that routing decision?',
    'final.4': 'Two directors disagree about whether a newly formed oversight committee can authorize a project. Which document should define its remit and voting authority?',
    'final.47': 'An office is replacing wired client access with Wi-Fi. Which IEEE family should the architect specify for wireless LAN operation?',
    'final.67': 'An audit team has collected hundreds of documents. Which artifact should staff use to map control identifiers to supporting files and their locations?',
    'final.86': 'A service owner is preparing a major change. Which document should identify affected audiences, notification channels and the timing of notices?',
}
