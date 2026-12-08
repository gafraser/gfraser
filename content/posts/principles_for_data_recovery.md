---
title: Principles For Data Recovery
date: 2023-10-20T18:34:00
draft: false
description: >-
  RTO versus RPO, why replication is not a recovery strategy for cyber attacks,
  and how immutable copies change the outcome.
tags:
  - Data
  - Ransomware
  - Corruption
  - Cyber
  - Replication
  - Immutability
toc: false
---
Data recovery is a complex topic to manage. Disaster recovery capability is usually designed for a world where the threat was losing a site: a fire, a flood, a power failure. In that world the data is fine and the problem is getting it back in front of the people who need it. A cyber attack turns that on its head. The data itself becomes the issue, and many of the mechanisms we rely on to protect it can spread the damage rather than contain it.

This post sets out some of the principles I think matter when managing data recovery, starting with the two measures everyone quotes and few organisations really understand let alone test.

## RTO and RPO

The two objectives are often quoted together, but they answer different questions.

- **Recovery Time Objective (RTO)** is how long a system can be in recovery before the business is harmed. NIST defines it as "the overall length of time an information system's components can be in the recovery phase before negatively impacting the organization's mission or mission/business processes" ([NIST SP 800-34](https://csrc.nist.gov/glossary/term/recovery_time_objective)).
- **Recovery Point Objective (RPO)** is how much data the business can afford to lose, expressed as a point in time: "the point in time to which data must be recovered after an outage" ([NIST SP 800-34](https://csrc.nist.gov/glossary/term/recovery_point_objective)).

RTO is about **time**; RPO is about **data**. An RPO of fifteen minutes says nothing about how quickly the system comes back, only that when it does, at most fifteen minutes of transactions will be missing.

Recovery Point Objectives must be defined by business teams. Only the business can say what losing an hour of payments, trades or customer instructions actually means. But two things are often missed:

1. **Restoring to the RPO is not the end of recovery.** Everything between the recovery point and the moment of failure has to be identified, recreated or reconciled before the service is trustworthy again. That work sits on top of the RTO and is frequently longer than the technical restore.
2. **RTO and RPO are system measures; impact tolerances are service measures.** Under the UK regime, firms set an impact tolerance for each important business service ([PRA SS1/21](https://www.bankofengland.co.uk/prudential-regulation/publication/2021/march/operational-resilience-impact-tolerances-for-important-business-services-ss)). A service is usually delivered by many systems, each with its own RTO and RPO, and the tolerance applies to the service end to end, including the reconciliation work above. A set of individually compliant system RTOs can still add up to a breached tolerance.

## Replication: excellent for availability, dangerous for corruption

Replication keeps a second copy of data continuously up to date, usually in another data centre or cloud region.

- **Synchronous replication** writes to both copies before confirming a transaction, giving an RPO close to zero. The cost is latency, which limits how far apart the two sites can be.
- **Asynchronous replication** confirms locally and copies shortly afterwards. It works over longer distances, at the cost of a small, variable data loss window.

Both are excellent answers to losing a site. Neither is an answer to corruption. Replication is designed to copy every change faithfully and quickly, and it cannot tell a legitimate update from a malicious one. If data is encrypted, deleted or quietly altered in production, replication will deliver the same damage to the second site within seconds. **Replication is not a backup.**

Recovery from corruption needs **point-in-time copies**: snapshots or backups that preserve the data as it was before the damage, kept for long enough that a clean version still exists when you need it.

## Why do cyber attacks make this different?

Ransomware groups understand this as well as we do, and they plan for it.

- **Backups are a target.** In Sophos' 2024 survey of 2,974 organisations hit by ransomware, 94% said the attackers had tried to compromise their backups, and 57% of those attempts succeeded. Where backups were compromised, organisations were almost twice as likely to pay the ransom, and their overall recovery costs were eight times higher ([Sophos](https://www.sophos.com/en-gb/blog/the-impact-of-compromised-backups-on-ransomware-outcomes)).
- **Connected copies are exposed copies.** The UK's NCSC has seen ransomware encrypt not only the original data but also the connected USB, network and cloud storage holding the backups ([NCSC](https://www.ncsc.gov.uk/blog-post/offline-backups-in-an-online-world)).
- **Attackers go for the recovery tooling.** Mandiant's latest M-Trends report describes attackers targeting backup and virtualisation infrastructure with growing precision ([M-Trends 2026](https://cloud.google.com/blog/topics/threat-intelligence/m-trends-2026)). An attacker with the backup administrator's credentials does not need to break the backup; they can delete it.
- **The clean point may be weeks old.** Mandiant put the global median dwell time (how long an attacker is inside before being detected) at 14 days in 2025, and 122 days for espionage cases ([M-Trends 2026](https://cloud.google.com/blog/topics/threat-intelligence/m-trends-2026)). Anything backed up during that time may already contain the attacker's foothold, or data they have tampered with.

That last point changes what RPO means in a cyber event. The configured RPO assumes you will restore the most recent copy. In a cyber attack the question is inverted: **what is the most recent copy you can prove is clean?** That may be days or weeks before the incident, and everything after it has to be rebuilt or reconciled or potentially written off.

Not all organisations are convinced there is a reasonable need to prepare for complex data issues after an extreme disruption such as a cyber attack. Protiviti's paper [Principles for Data Recovery From a Severe Cyber Scenario](https://www.protiviti.com/gl-en/insights-paper/principles-for-data-recovery-severe-cyber-scenario) makes the case well. It argues that traditional RTOs and RPOs break down when data is corrupted, that impact tolerances should guide recovery instead, and that a careful staged recovery is better than racing a fixed deadline and restoring the problem along with the data.

## Immutability: making the recovery copy untouchable

If attackers will try to delete or encrypt your backups, at least one copy has to be beyond their reach. That is what immutability provides: data written once that cannot be changed or deleted until a retention period expires (WORM, "write once, read many").

Cloud storage makes this practical. Amazon S3 Object Lock, for example, has two modes, and the difference matters ([AWS documentation](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html)):

- **Governance mode** stops most users from deleting data, but anyone with a specific permission can override it. A compromised administrator account may hold that permission.
- **Compliance mode** cannot be overridden by any user, including the account's root user, until the retention period ends.

For a recovery copy designed to survive a privileged attacker, it is the compliance-style guarantee that counts.

Immutability on its own is not enough. The principles I would apply:

1. **Separate the control plane.** The immutable copy should sit behind different identities, credentials and ideally a different account or tenancy from production (a logical air gap), so that compromising production does not compromise the vault.
2. **Retain for longer than plausible dwell time.** If attackers can sit undetected for weeks, retention measured in days only guarantees you an immutable copy of the compromise.
3. **Protect the keys.** Encrypt backup data, and manage the keys so that an attacker in production cannot destroy or withhold them.
4. **Watch the backups.** Alert on unusual deletions, retention changes and privileged actions against backup systems. Attempted backup compromise is one of the clearest signals of an attack in progress.
5. **Prove the copy is clean.** Scan and validate data before trusting it, and know in advance how you will identify the last known good point.
6. **Test the restore, not the backup.** A backup that has never been restored at scale is a hope, not a capability. Test that data can be recovered and reconciled within the service's impact tolerance.

The NCSC's [principles for ransomware-resistant backups](https://www.ncsc.gov.uk/collection/ransomware-resistant-backups) cover much of this for both on-premises and cloud backups, and CISA's [#StopRansomware Guide](https://www.cisa.gov/stopransomware/ransomware-guide) opens with the same advice: maintain offline, encrypted backups of critical data and regularly test their availability and integrity. In the US financial sector, [Sheltered Harbor](https://shelteredharbor.org/) goes further. It is an industry standard for vaulting critical customer account data in an immutable, isolated vault, so that customers can still reach their balances and funds even if primary systems and backups both fail.

## Summary

- RTO is how long; RPO is how much. Both are system measures. Impact tolerances are what the service is held to, end to end.
- Replication protects against losing a site, not against corruption. It will copy the attack.
- In a cyber event, the real recovery point is the last copy you can prove is clean.
- Assume backups will be targeted. Keep at least one immutable, separately controlled copy, retained for longer than an attacker could plausibly stay hidden.
- Plan and test the reconciliation and rebuild work, not just the restore.

## Further reading

- [NCSC: Principles for ransomware-resistant backups](https://www.ncsc.gov.uk/collection/ransomware-resistant-backups)
- [NCSC: Offline backups in an online world](https://www.ncsc.gov.uk/blog-post/offline-backups-in-an-online-world)
- [CISA: #StopRansomware Guide](https://www.cisa.gov/stopransomware/ransomware-guide)
- [Protiviti: Principles for Data Recovery From a Severe Cyber Scenario](https://www.protiviti.com/gl-en/insights-paper/principles-for-data-recovery-severe-cyber-scenario)
- [Sophos: The impact of compromised backups on ransomware outcomes](https://www.sophos.com/en-gb/blog/the-impact-of-compromised-backups-on-ransomware-outcomes)
- [Mandiant: M-Trends 2026](https://cloud.google.com/blog/topics/threat-intelligence/m-trends-2026)
- [PRA SS1/21: Impact tolerances for important business services](https://www.bankofengland.co.uk/prudential-regulation/publication/2021/march/operational-resilience-impact-tolerances-for-important-business-services-ss)
- [AWS: Locking objects with S3 Object Lock](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html)
