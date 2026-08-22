import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map, take } from 'rxjs';
import { Auth } from '../services/auth';

export const adminGuard: CanActivateFn = (route, state) => {
  const auth = inject(Auth);
  const router = inject(Router);

  return auth.currentUser$.pipe(
    take(1),
    map(user => {
      if (user?.isAdmin) {
        return true;
      }
      if (!user) {
        router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
      } else {
        router.navigate(['/']);
      }
      return false;
    })
  );
};