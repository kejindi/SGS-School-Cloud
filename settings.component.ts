
import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StoreService, User, Classe, Subject } from '../../services/store.service';

@Component({
  selector: 'app-settings-manager',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe],
  template: `
    <div class="flex flex-col h-full bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div class="flex border-b border-slate-200 bg-white px-4 pt-4">
            <button (click)="settingsTab.set('GENERAL')" class="px-6 py-3 text-sm font-bold border-b-2 transition flex items-center gap-2" [class.border-blue-500]="settingsTab() === 'GENERAL'" [class.text-blue-600]="settingsTab() === 'GENERAL'">
                Général
            </button>
            <button (click)="settingsTab.set('TEACHERS')" class="px-6 py-3 text-sm font-bold border-b-2 transition flex items-center gap-2" [class.border-blue-500]="settingsTab() === 'TEACHERS'" [class.text-blue-600]="settingsTab() === 'TEACHERS'">
                Professeurs
            </button>
            <button (click)="settingsTab.set('CLASSES')" class="px-6 py-3 text-sm font-bold border-b-2 transition flex items-center gap-2" [class.border-blue-500]="settingsTab() === 'CLASSES'" [class.text-blue-600]="settingsTab() === 'CLASSES'">
                Classes
            </button>
            <button (click)="settingsTab.set('SUBJECTS')" class="px-6 py-3 text-sm font-bold border-b-2 transition flex items-center gap-2" [class.border-blue-500]="settingsTab() === 'SUBJECTS'" [class.text-blue-600]="settingsTab() === 'SUBJECTS'">
                Matières
            </button>
        </div>

        <div class="flex-1 overflow-auto p-6 bg-slate-50">
            <!-- General Settings -->
            @if (settingsTab() === 'GENERAL') {
                <div class="max-w-2xl bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
                    <div>
                         <h3 class="font-bold text-slate-800 mb-4 pb-2 border-b">Informations de l'école</h3>
                         <div class="space-y-4">
                            <div>
                                <label class="block text-xs font-bold text-slate-500 uppercase mb-1">Logo de l'école</label>
                                <div class="flex items-center gap-4">
                                    @if(school()?.logoUrl) {
                                        <img [src]="school()?.logoUrl" class="w-16 h-16 rounded object-contain border bg-slate-50">
                                    }
                                    <input type="file" (change)="updateLogo($event)" class="text-xs bg-white">
                                </div>
                            </div>
                            <div>
                                <label class="block text-xs font-bold text-slate-500 uppercase mb-1">Montant Écolage par défaut (Ar)</label>
                                <input type="number" [ngModel]="school()?.defaultFeeAmount" (change)="store.updateSchoolSettings(school()!.id, { defaultFeeAmount: $any($event.target).value })" class="w-full bg-white border border-slate-300 rounded p-2">
                            </div>
                         </div>
                    </div>

                    <div>
                        <h3 class="font-bold text-slate-800 mb-4 pb-2 border-b">Configuration Académique</h3>
                        <div class="space-y-4">
                             <div>
                                <label class="block text-xs font-bold text-slate-500 uppercase mb-1">Année Scolaire en cours</label>
                                <input type="text" [ngModel]="school()?.currentSchoolYear" (change)="store.updateSchoolSettings(school()!.id, { currentSchoolYear: $any($event.target).value })" placeholder="ex: 2023 - 2024" class="w-full bg-white border border-slate-300 rounded p-2">
                            </div>
                             <div>
                                <label class="block text-xs font-bold text-slate-500 uppercase mb-1">Règle d'impression (Impayés)</label>
                                <select [ngModel]="school()?.printingRule || 'STRICT'" (change)="store.updateSchoolSettings(school()!.id, { printingRule: $any($event.target).value })" class="w-full bg-white border border-slate-300 rounded p-2 text-sm">
                                    <option value="STRICT">Strict (Mois en cours requis)</option>
                                    <option value="FLEXIBLE">Flexible (Derniers 3 mois)</option>
                                    <option value="NONE">Sans restriction</option>
                                </select>
                                <p class="text-[10px] text-slate-500 mt-1">
                                    Définit si les bulletins peuvent être imprimés pour les élèves n'ayant pas payé.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div class="pt-2">
                        <h3 class="font-bold text-slate-800 mb-4 pb-2 border-b">Abonnement</h3>
                        <div class="bg-blue-50 p-4 rounded-lg mb-4 border border-blue-100">
                            <div class="text-sm font-bold text-blue-800">Expire le : {{ school()?.subscriptionEnd | date:'dd MMMM yyyy' }}</div>
                            <div class="text-xs text-blue-600 mt-1">Contactez l'administrateur pour renouveler.</div>
                        </div>
                        <div class="flex gap-2">
                            <input type="text" #subCode placeholder="Code d'abonnement" class="flex-1 bg-white border border-slate-300 rounded p-2 text-sm uppercase font-mono">
                            <button (click)="renewSubscription(subCode.value)" class="bg-green-600 text-white px-4 py-2 rounded font-bold text-sm hover:bg-green-700">Renouveler</button>
                        </div>
                    </div>
                </div>
            }
            
            <!-- Teachers Settings -->
            @if (settingsTab() === 'TEACHERS') {
                <div class="flex flex-col h-full">
                    <div class="flex justify-between mb-4">
                        <h3 class="font-bold text-slate-800">Liste des Professeurs</h3>
                        <button (click)="openTeacherModal()" class="bg-blue-600 text-white px-4 py-2 rounded font-bold text-sm hover:bg-blue-700">Ajouter Professeur</button>
                    </div>
                    <div class="bg-white rounded-lg border border-slate-200 overflow-hidden">
                        <table class="w-full text-left text-sm">
                            <thead class="bg-slate-50 border-b">
                                <tr>
                                    <th class="p-3 font-bold text-slate-500">Nom</th>
                                    <th class="p-3 font-bold text-slate-500">Identifiant</th>
                                    <th class="p-3 font-bold text-slate-500 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y">
                                @for(teacher of teachers(); track teacher.id) {
                                    <tr>
                                        <td class="p-3 font-medium">{{ teacher.name }}</td>
                                        <td class="p-3 text-slate-500">{{ teacher.username }}</td>
                                        <td class="p-3 text-right">
                                            <button (click)="editTeacher(teacher)" class="text-blue-600 hover:text-blue-800 mr-3">Modifier</button>
                                            <button (click)="confirmDeleteTeacher(teacher)" class="text-red-600 hover:text-red-800">Supprimer</button>
                                        </td>
                                    </tr>
                                }
                            </tbody>
                        </table>
                    </div>
                </div>
            }

            <!-- Classes Settings -->
            @if (settingsTab() === 'CLASSES') {
                <div class="flex flex-col h-full">
                    <div class="flex justify-between mb-4">
                        <h3 class="font-bold text-slate-800">Liste des Classes</h3>
                        <button (click)="openClassModal()" class="bg-blue-600 text-white px-4 py-2 rounded font-bold text-sm hover:bg-blue-700">Ajouter Classe</button>
                    </div>
                    <div class="bg-white rounded-lg border border-slate-200 overflow-hidden">
                        <table class="w-full text-left text-sm">
                            <thead class="bg-slate-50 border-b">
                                <tr>
                                    <th class="p-3 font-bold text-slate-500">Nom</th>
                                    <th class="p-3 font-bold text-slate-500">Niveau</th>
                                    <th class="p-3 font-bold text-slate-500 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y">
                                @for(cls of classes(); track cls.id) {
                                    <tr>
                                        <td class="p-3 font-medium">{{ cls.name }}</td>
                                        <td class="p-3 text-slate-500">{{ cls.level }}</td>
                                        <td class="p-3 text-right flex items-center justify-end gap-3">
                                            <button (click)="editClass(cls)" class="text-blue-600 hover:text-blue-800">Modifier</button>
                                            <button (click)="confirmDeleteClass(cls)" class="text-red-600 hover:text-red-800">Supprimer</button>
                                        </td>
                                    </tr>
                                }
                            </tbody>
                        </table>
                    </div>
                </div>
            }
            
            <!-- Subjects Settings -->
            @if (settingsTab() === 'SUBJECTS') {
                <div class="flex flex-col h-full">
                    <div class="flex justify-between mb-4">
                        <h3 class="font-bold text-slate-800">Liste des Matières</h3>
                        <button (click)="openSubjectModal()" class="bg-blue-600 text-white px-4 py-2 rounded font-bold text-sm hover:bg-blue-700">Ajouter Matière</button>
                    </div>
                    <div class="bg-white rounded-lg border border-slate-200 overflow-hidden">
                        <table class="w-full text-left text-sm">
                            <thead class="bg-slate-50 border-b">
                                <tr>
                                    <th class="p-3 font-bold text-slate-500">Nom</th>
                                    <th class="p-3 font-bold text-slate-500">Code</th>
                                    <th class="p-3 font-bold text-slate-500 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y">
                                @for(sub of subjects(); track sub.id) {
                                    <tr>
                                        <td class="p-3 font-medium">{{ sub.name }}</td>
                                        <td class="p-3 text-slate-500 font-mono">{{ sub.code }}</td>
                                        <td class="p-3 text-right">
                                            <button (click)="editSubject(sub)" class="text-blue-600 hover:text-blue-800 mr-3">Modifier</button>
                                            <button (click)="confirmDeleteSubject(sub)" class="text-red-600 hover:text-red-800">Supprimer</button>
                                        </td>
                                    </tr>
                                }
                            </tbody>
                        </table>
                    </div>
                </div>
            }
        </div>
    </div>

    <!-- TEACHER MODAL -->
      @if (showTeacherModal) {
          <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
              <div class="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                  <div class="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                      <h3 class="font-bold text-lg text-slate-800">{{ editingTeacher ? 'Modifier Professeur' : 'Nouveau Professeur' }}</h3>
                      <button (click)="closeTeacherModal()" class="text-slate-400 hover:text-slate-600">✕</button>
                  </div>
                  <div class="p-6 space-y-4">
                       <div>
                           <label class="block text-xs font-bold text-slate-500 uppercase mb-1">Nom Complet</label>
                           <input type="text" [(ngModel)]="teacherForm.name" class="w-full bg-white border border-slate-300 rounded p-2 text-sm">
                       </div>
                       <div class="grid grid-cols-2 gap-4">
                           <div>
                               <label class="block text-xs font-bold text-slate-500 uppercase mb-1">Identifiant</label>
                               <input type="text" [(ngModel)]="teacherForm.username" class="w-full bg-white border border-slate-300 rounded p-2 text-sm">
                           </div>
                           <div>
                               <label class="block text-xs font-bold text-slate-500 uppercase mb-1">Mot de passe</label>
                               <input type="text" [(ngModel)]="teacherForm.password" class="w-full bg-white border border-slate-300 rounded p-2 text-sm" placeholder="Optionnel si modif">
                           </div>
                       </div>
                       
                       <div class="pt-2">
                           <label class="block text-xs font-bold text-slate-500 uppercase mb-2">Classes Attribuées</label>
                           <div class="flex flex-wrap gap-2 max-h-24 overflow-y-auto p-2 bg-slate-50 rounded border">
                               @for(cls of classes(); track cls.id) {
                                   <label class="inline-flex items-center gap-2 bg-white px-2 py-1 rounded border text-xs cursor-pointer hover:bg-slate-100">
                                       <input type="checkbox" [checked]="isClassAssigned(cls.id)" (change)="toggleTeacherClass(cls.id)">
                                       {{ cls.name }}
                                   </label>
                               }
                           </div>
                       </div>
                       
                       <div class="pt-2">
                           <label class="block text-xs font-bold text-slate-500 uppercase mb-2">Matières Enseignées</label>
                           <div class="flex flex-wrap gap-2 max-h-24 overflow-y-auto p-2 bg-slate-50 rounded border">
                               @for(sub of subjects(); track sub.id) {
                                   <label class="inline-flex items-center gap-2 bg-white px-2 py-1 rounded border text-xs cursor-pointer hover:bg-slate-100">
                                       <input type="checkbox" [checked]="isSubjectAssigned(sub.id)" (change)="toggleTeacherSubject(sub.id)">
                                       {{ sub.name }}
                                   </label>
                               }
                           </div>
                       </div>
                  </div>
                  <div class="p-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
                      <button (click)="closeTeacherModal()" class="px-4 py-2 text-slate-600 font-bold hover:bg-slate-200 rounded">Annuler</button>
                      <button (click)="saveTeacher()" class="px-6 py-2 bg-blue-600 text-white font-bold rounded hover:bg-blue-700 shadow-lg shadow-blue-600/20">Enregistrer</button>
                  </div>
              </div>
          </div>
      }

      <!-- CLASS MODAL -->
      @if (showClassModal) {
          <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
              <div class="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                  <div class="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                      <h3 class="font-bold text-lg text-slate-800">{{ editingClass ? 'Modifier Classe' : 'Nouvelle Classe' }}</h3>
                      <button (click)="closeClassModal()" class="text-slate-400 hover:text-slate-600">✕</button>
                  </div>
                  <div class="p-6 space-y-4">
                       <div>
                           <label class="block text-xs font-bold text-slate-500 uppercase mb-1">Nom de la Classe</label>
                           <input type="text" [(ngModel)]="classForm.name" placeholder="Ex: 6ème A" class="w-full bg-white border border-slate-300 rounded p-2 text-sm">
                       </div>
                       <div>
                           <label class="block text-xs font-bold text-slate-500 uppercase mb-1">Niveau</label>
                           <select [(ngModel)]="classForm.level" class="w-full bg-white border border-slate-300 rounded p-2 text-sm">
                               <option value="6ème">6ème</option>
                               <option value="5ème">5ème</option>
                               <option value="4ème">4ème</option>
                               <option value="3ème">3ème</option>
                               <option value="Seconde">Seconde</option>
                               <option value="Première">Première</option>
                               <option value="Terminale">Terminale</option>
                               <option value="Autre">Autre</option>
                           </select>
                       </div>
                  </div>
                  <div class="p-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
                      <button (click)="closeClassModal()" class="px-4 py-2 text-slate-600 font-bold hover:bg-slate-200 rounded">Annuler</button>
                      <button (click)="saveClass()" class="px-6 py-2 bg-blue-600 text-white font-bold rounded hover:bg-blue-700 shadow-lg shadow-blue-600/20">Enregistrer</button>
                  </div>
              </div>
          </div>
      }

      <!-- SUBJECT MODAL -->
      @if (showSubjectModal) {
          <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
              <div class="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                  <div class="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                      <h3 class="font-bold text-lg text-slate-800">{{ editingSubject ? 'Modifier Matière' : 'Nouvelle Matière' }}</h3>
                      <button (click)="closeSubjectModal()" class="text-slate-400 hover:text-slate-600">✕</button>
                  </div>
                  <div class="p-6 space-y-4">
                       <div>
                           <label class="block text-xs font-bold text-slate-500 uppercase mb-1">Nom de la Matière</label>
                           <input type="text" [(ngModel)]="subjectForm.name" placeholder="Ex: Mathématiques" class="w-full bg-white border border-slate-300 rounded p-2 text-sm">
                       </div>
                       <div class="grid grid-cols-2 gap-4">
                           <div>
                               <label class="block text-xs font-bold text-slate-500 uppercase mb-1">Code (Abréviation)</label>
                               <input type="text" [(ngModel)]="subjectForm.code" placeholder="Ex: MATH" class="w-full bg-white border border-slate-300 rounded p-2 text-sm uppercase">
                           </div>
                           <div>
                               <label class="block text-xs font-bold text-slate-500 uppercase mb-1">Couleur (Planning)</label>
                               <select [(ngModel)]="subjectForm.color" class="w-full bg-white border border-slate-300 rounded p-2 text-sm">
                                   <option value="bg-blue-100 text-blue-800">Bleu</option>
                                   <option value="bg-red-100 text-red-800">Rouge</option>
                                   <option value="bg-green-100 text-green-800">Vert</option>
                                   <option value="bg-yellow-100 text-yellow-800">Jaune</option>
                                   <option value="bg-purple-100 text-purple-800">Violet</option>
                                   <option value="bg-indigo-100 text-indigo-800">Indigo</option>
                                   <option value="bg-pink-100 text-pink-800">Rose</option>
                                   <option value="bg-gray-100 text-gray-800">Gris</option>
                               </select>
                           </div>
                       </div>
                       <!-- Preview Color -->
                       <div class="p-2 rounded text-center text-xs font-bold border border-dashed border-slate-300" [ngClass]="subjectForm.color">
                           Aperçu : {{ subjectForm.name || 'Matière' }}
                       </div>
                  </div>
                  <div class="p-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
                      <button (click)="closeSubjectModal()" class="px-4 py-2 text-slate-600 font-bold hover:bg-slate-200 rounded">Annuler</button>
                      <button (click)="saveSubject()" class="px-6 py-2 bg-blue-600 text-white font-bold rounded hover:bg-blue-700 shadow-lg shadow-blue-600/20">Enregistrer</button>
                  </div>
              </div>
          </div>
      }

      <!-- CONFIRMATION TOAST -->
      @if (confirmationData) {
          <div class="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
              <div class="bg-white rounded-xl shadow-2xl p-6 max-w-sm w-full animate-in zoom-in-95">
                  <h3 class="font-bold text-lg text-slate-800 mb-2">Confirmer la suppression</h3>
                  <p class="text-sm text-slate-500 mb-6">Êtes-vous sûr de vouloir supprimer cet élément ?</p>
                  <div class="flex justify-end gap-3">
                      <button (click)="confirmationData = null" class="px-4 py-2 text-slate-600 font-bold hover:bg-slate-100 rounded">Annuler</button>
                      <button (click)="executeDelete()" class="px-4 py-2 bg-red-600 text-white font-bold rounded hover:bg-red-700">Supprimer</button>
                  </div>
              </div>
          </div>
      }
  `
})
export class SettingsManagerComponent {
  store: StoreService = inject(StoreService);

  school = computed(() => this.store.schools().find(s => s.id === this.store.currentUser()?.schoolId));
  teachers = computed(() => this.store.users().filter(u => u.schoolId === this.school()?.id && u.role === 'TEACHER'));
  classes = computed(() => this.store.classes().filter(c => c.schoolId === this.school()?.id));
  subjects = computed(() => this.store.subjects().filter(s => s.schoolId === this.school()?.id));
  
  settingsTab = signal<'GENERAL' | 'TEACHERS' | 'CLASSES' | 'SUBJECTS'>('GENERAL');

  showTeacherModal = false;
  showClassModal = false;
  showSubjectModal = false;

  editingTeacher: User | null = null;
  editingClass: Classe | null = null;
  editingSubject: Subject | null = null;
  
  teacherForm: any = { assignedClassIds: [], assignedSubjectIds: [] };
  classForm: any = {};
  subjectForm: any = {};

  confirmationData: { type: string, item: any } | null = null;

  updateLogo(event: any) {
      const file = event.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
           this.store.updateSchoolLogo(this.school()!.id, e.target?.result as string);
        };
        reader.readAsDataURL(file);
      }
  }

  renewSubscription(code: string) {
      const res = this.store.renewSubscriptionWithCode(this.school()!.id, code);
      alert(res.message);
  }

  // Teachers
  openTeacherModal() { 
      this.editingTeacher = null;
      this.teacherForm = { name: '', username: '', password: '', assignedClassIds: [], assignedSubjectIds: [] };
      this.showTeacherModal = true;
  }
  
  editTeacher(t: User) {
      this.editingTeacher = t;
      this.teacherForm = { ...t };
      this.showTeacherModal = true;
  }
  
  closeTeacherModal() {
      this.showTeacherModal = false;
  }
  
  isClassAssigned(classId: string) { return this.teacherForm.assignedClassIds?.includes(classId); }
  isSubjectAssigned(subId: string) { return this.teacherForm.assignedSubjectIds?.includes(subId); }
  
  toggleTeacherClass(classId: string) {
      if(!this.teacherForm.assignedClassIds) this.teacherForm.assignedClassIds = [];
      const idx = this.teacherForm.assignedClassIds.indexOf(classId);
      if(idx > -1) this.teacherForm.assignedClassIds.splice(idx, 1);
      else this.teacherForm.assignedClassIds.push(classId);
  }
  
  toggleTeacherSubject(subId: string) {
      if(!this.teacherForm.assignedSubjectIds) this.teacherForm.assignedSubjectIds = [];
      const idx = this.teacherForm.assignedSubjectIds.indexOf(subId);
      if(idx > -1) this.teacherForm.assignedSubjectIds.splice(idx, 1);
      else this.teacherForm.assignedSubjectIds.push(subId);
  }
  
  saveTeacher() {
      if(!this.teacherForm.name || !this.teacherForm.username) return;
      
      const teacherData: User = {
          id: this.editingTeacher ? this.editingTeacher.id : crypto.randomUUID(),
          schoolId: this.school()!.id,
          role: 'TEACHER',
          ...this.teacherForm
      };
      
      if(this.editingTeacher) this.store.updateTeacher(teacherData);
      else this.store.addTeacher(teacherData);
      
      this.closeTeacherModal();
  }

  confirmDeleteTeacher(t: User) { this.confirmationData = { type: 'TEACHER', item: t }; }

  // Classes
  openClassModal() { 
      this.editingClass = null;
      this.classForm = { name: '', level: '6ème' };
      this.showClassModal = true;
  }
  editClass(c: Classe) {
      this.editingClass = c;
      this.classForm = { ...c };
      this.showClassModal = true;
  }
  closeClassModal() { this.showClassModal = false; }
  
  saveClass() {
      if (!this.classForm.name) return;
      const classData: Classe = {
          id: this.editingClass ? this.editingClass.id : crypto.randomUUID(),
          schoolId: this.school()!.id,
          ...this.classForm
      };
      if (this.editingClass) {
          this.store.classes.update(list => list.map(c => c.id === classData.id ? classData : c));
      } else {
          this.store.addClass(classData);
      }
      this.closeClassModal();
  }

  confirmDeleteClass(c: Classe) { this.confirmationData = { type: 'CLASS', item: c }; }

  // Subjects
  openSubjectModal() {
       this.editingSubject = null;
       this.subjectForm = { name: '', code: '', color: 'bg-blue-100 text-blue-800' };
       this.showSubjectModal = true;
  }
  editSubject(s: Subject) { 
      this.editingSubject = s;
      this.subjectForm = { ...s };
      this.showSubjectModal = true;
  }
  closeSubjectModal() { this.showSubjectModal = false; }
  
  saveSubject() {
      if (!this.subjectForm.name || !this.subjectForm.code) return;
      const subData: Subject = {
          id: this.editingSubject ? this.editingSubject.id : crypto.randomUUID(),
          schoolId: this.school()!.id,
          ...this.subjectForm
      };
      
      if (this.editingSubject) {
          this.store.subjects.update(list => list.map(s => s.id === subData.id ? subData : s));
      } else {
          this.store.addSubject(subData);
      }
      this.closeSubjectModal();
  }

  confirmDeleteSubject(s: Subject) { this.confirmationData = { type: 'SUBJECT', item: s }; }

  executeDelete() {
      if (!this.confirmationData) return;
      const { type, item } = this.confirmationData;

      if (type === 'TEACHER') this.store.deleteTeacher(item.id);
      if (type === 'CLASS') this.store.deleteClass(item.id);
      if (type === 'SUBJECT') this.store.deleteSubject(item.id);

      this.confirmationData = null;
  }
}
