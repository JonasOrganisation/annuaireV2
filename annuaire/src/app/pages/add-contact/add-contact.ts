import { Component, signal, inject } from '@angular/core';
import {
  email,
  form,
  FormField,
  FormRoot,
  min,
  minLength,
  required,
  validate,
} from '@angular/forms/signals';
import { JsonPipe } from '@angular/common';
import { PeopleApiService } from '../../services/people-api.service';
import { Person, PersonForm } from '../../models/persons.model';
import { NewPerson } from '../../models/persons.model';
@Component({
  imports: [FormRoot, FormField, JsonPipe],
  selector: 'app-add-contact',
  styleUrl: './add-contact.css',
  templateUrl: './add-contact.html',
})
export class AddContact {
  loading = signal(true); // on attend
  error = signal<string | null>(null);
  created = signal<Person | null>(null);
  private readonly personApi = inject(PeopleApiService);

  person = signal<PersonForm>({
    firstname: '',
    lastname: '',
    gender: '',

    age: 0,
    email: '',
    cell: '',
    city: '',
  });
  personForm = form(
    this.person,
    (path) => {
      required(path.gender, { message: 'une selecion est obligatoire' });
      required(path.firstname, { message: 'un Prénom est obligatoire' });
      minLength(path.firstname, 2, { message: '2 caractères au moins.' });
      required(path.lastname, { message: 'un Nom est obligatoire' });
      minLength(path.lastname, 2, { message: '2 caractères au moins.' });

      required(path.age, { message: 'un Age est obligatoire' });
      required(path.email, { message: 'un Email est obligatoire' });
      email(path.email, { message: 'un Email valide est obligatoire' });
      required(path.city, { message: 'un city est obligatoire' });

      validate(path.age, ({ value }) =>
        Number.isInteger(value())
          ? undefined
          : { kind: 'wholeNumber', message: 'Un nombre entier, sans virgule.' },
      );
    },
    { submission: { action: async () => this.send() } },
  );
  sent = signal<{
    name: { last: string; first: string };
    gender: 'male' | 'female';
    location: {
      city: string;
    };
    email: string;
    cell: string;
    dob: { age: number };
  } | null>(null);

  send(): void {
    const value = this.person();
    if (value.gender === '') {
      return;
    }
    const newPerson: NewPerson = {
      name: { first: value.firstname, last: value.lastname },
      gender: value.gender,
      picture: { thumbnail: 'https://randomuser.me/api/portraits/lego/1.jpg' },
      nat: 'FR',
      dob: { age: value.age },
      email: value.email,
      cell: value.cell,
      location: { city: value.city },
    };

    this.personApi.add(newPerson);
    this.person.set({
      firstname: '',
      lastname: '',
      gender: '',
      age: 0,
      email: '',
      cell: '',
      city: '',
    });
    this.personForm().reset();
  }
}
