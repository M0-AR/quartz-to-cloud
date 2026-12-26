# Security policy

Quartz to Cloud is a static website: it has no server-side code, no accounts, no cookies and no analytics. The only
things it stores are the language choice and game and quiz progress, in the visitor's own browser (`localStorage`).

If you find a security problem (for example a way to run script through a URL parameter such as `?open=`), please
report it privately through GitHub: **Security → Report a vulnerability** on the repository page. Do not open a
public issue for it.

You can expect an answer within seven days. Fixes go to the `main` branch, which is what the live site serves.
