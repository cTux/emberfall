# Explicit parties

[Back to Worlds and chat](../worlds-and-chat.md).

## PARTY-01 — Explicit parties

World entry is ungrouped. Parties have at most four members. Two ungrouped players
form a party when an invitation is accepted; the inviter leads. Only leaders invite
or approve join requests. Targeting another member sends the request to the leader.
Nearby players offer E Invite to party, Join party or Accept using wrapped interaction
range. Pending requesters have a thin blue outline visible only to the recipient.
Requests expire after 30 seconds, are rate limited, and cannot switch existing
members between parties. Commands /party @name and /accept [@name] work world-wide;
/accept without a name requires exactly one request. /leave leaves the party and
returns the departing player to the village. The invited player immediately receives
a private yellow System message naming the inviter and showing `/accept @name`.
The inviter gets a separate confirmation. Relevant players receive yellow System
messages for other requests and command results. Leadership transfers to the oldest member
on departure, after the reconnect grace period. One remaining member dissolves the
party while retaining their dimension. Parties are temporary world-session state.

Only leaders (or ungrouped players) create dimensions. Existing voting/countdowns
apply to all party members, including members currently in another run. Such members
must return before voting. Different parties and solo players have independent runs
and forest resources. Joining during a run never teleports the new member; they may
enter through the village portal later. Combat, scaling and rewards use actual
dimension occupants. Party cards and leader crowns show actual membership.

Nicknames contain 3–12 ASCII letters, digits or underscores. Existing invalid
nicknames require a rename before world entry; saved identity/progress is retained.
