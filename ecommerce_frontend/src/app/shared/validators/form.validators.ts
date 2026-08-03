import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function passwordStrengthValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value as string;
    if (!value) {
      return null;
    }
    const hasNumber = /\d/.test(value);
    const hasLetter = /[a-zA-Z]/.test(value);
    if (value.length >= 8 && hasNumber && hasLetter) {
      return null;
    }
    return { passwordStrength: true };
  };
}

export function matchFieldsValidator(
  controlName: string,
  matchingControlName: string
): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const control = group.get(controlName);
    const matchingControl = group.get(matchingControlName);
    if (!control || !matchingControl) {
      return null;
    }
    if (matchingControl.errors && !matchingControl.errors['mismatch']) {
      return null;
    }
    if (control.value !== matchingControl.value) {
      matchingControl.setErrors({ mismatch: true });
      return { mismatch: true };
    }
    matchingControl.setErrors(null);
    return null;
  };
}

export function getControlErrorMessage(
  control: AbstractControl | null,
  fieldLabel: string
): string {
  if (!control || !control.errors || !control.touched) {
    return '';
  }

  if (control.errors['required']) {
    return `${fieldLabel} is required`;
  }
  if (control.errors['email']) {
    return 'Please enter a valid email address';
  }
  if (control.errors['minlength']) {
    return `${fieldLabel} must be at least ${control.errors['minlength'].requiredLength} characters`;
  }
  if (control.errors['maxlength']) {
    return `${fieldLabel} must be at most ${control.errors['maxlength'].requiredLength} characters`;
  }
  if (control.errors['pattern']) {
    return `${fieldLabel} format is invalid`;
  }
  if (control.errors['passwordStrength']) {
    return 'Password must be at least 8 characters with letters and numbers';
  }
  if (control.errors['mismatch']) {
    return 'Passwords do not match';
  }
  if (control.errors['min']) {
    return `${fieldLabel} must be at least ${control.errors['min'].min}`;
  }

  return `${fieldLabel} is invalid`;
}
