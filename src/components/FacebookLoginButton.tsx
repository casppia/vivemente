import { ComponentProps } from 'react';
import { Facebook } from 'lucide-react';
import { LoginButton } from 'react-facebook';

type LoginButtonProps = ComponentProps<typeof LoginButton>;

interface FacebookLoginButtonProps {
  onSuccess: NonNullable<LoginButtonProps['onSuccess']>;
  onError: NonNullable<LoginButtonProps['onError']>;
}

// LoginButton passes extra props on to its <button>, but its types leave out className.
const StyledLoginButton = LoginButton as (
  props: LoginButtonProps & { className?: string }
) => JSX.Element;

export function FacebookLoginButton({ onSuccess, onError }: FacebookLoginButtonProps) {
  return (
    <StyledLoginButton
      onSuccess={onSuccess}
      onError={onError}
      className="w-full inline-flex justify-center py-2 px-4 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm bg-white dark:bg-gray-800 text-sm font-medium text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700"
    >
      <Facebook className="h-5 w-5 mr-2" />
      Facebook
    </StyledLoginButton>
  );
}
