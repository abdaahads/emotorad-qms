import NextAuth from 'next-auth';

declare module 'next-auth' {
  /**
   * Augment the Session object to include our custom user ID.  Without
   * this declaration TypeScript will complain when accessing `session.user.id`.
   */
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
    };
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id?: string;
  }
}