import type {Metadata} from 'next';
import Link from 'next/link';

export const metadata:Metadata={alternates:{canonical:'/account-deletion'},description:'How to request deletion of your KampusOne account and what happens to your account data.',title:'Delete your KampusOne account'};
export default function AccountDeletion(){
  return <article className="article-shell legal">
    
    <h1>Request account deletion</h1>
    <p>You can request deletion of your KampusOne account and its associated data here, even if you have uninstalled the app.</p>
    <section><h2>Send a deletion request</h2>
      <p>Email support@kampusone.app from the email address registered to your account. Use the subject “Delete my KampusOne account” and include your username if you know it. We will verify ownership before deleting an account. Do not send your password, payment details or identity documents.</p>
      <a className="button" href="mailto:support@kampusone.app?subject=Delete%20my%20KampusOne%20account">Request deletion by email</a>
      <p>If you cannot access your registered email, contact the same support address and explain the access issue so we can help verify ownership.</p>
    </section>
    <section><h2>Delete through your account</h2>
      <p>In KampusOne, open Account ownership and select Delete account. Request the confirmation code, enter the code sent to your email, type DELETE and confirm. You can also use the website after signing in.</p>
      <a className="text-link" href="https://mobile.kampusone.app/delete-account">Open account deletion on the web</a>
    </section>
    <section><h2>What happens to your data</h2>
      <p>Your profile, posts, comments, study history and uploaded files leave the app at once, and you are signed out on every device. For 24 months we keep one locked record of your details, posts, payments and support messages, for fraud, disputes and the law. Nobody in the app can see it. Then it is deleted. Payment and accounting records can be kept longer where the law requires it. If you ask by email, support tells you when it is done.</p>
      <p><Link href="/privacy">Read the privacy policy</Link></p>
    </section>
  </article>;
}
