import { Component, Input, Output, EventEmitter, HostListener,ViewChild } from '@angular/core';
import { TabStripComponent} from "@progress/kendo-angular-layout";
import { FormGroup, FormControl, Validators ,FormBuilder} from '@angular/forms';
import { starServices } from 'starlib';
import { Starlib1 } from '../../Starlib1';
import { StarNotifyService } from '../../../services/starnotification.service';

import { BreakpointObserver, Breakpoints, BreakpointState } from '@angular/cdk/layout';

import { Subscription } from 'rxjs';
import { IntlService } from "@progress/kendo-angular-intl";
import {  ViewEncapsulation } from "@angular/core";
import { Router } from '@angular/router';
import { TabAlignment } from '@progress/kendo-angular-layout';
import { scdalarmEventScdScdAlarmEventForm , componentConfigDef} from '@modeldir/model';


 const createFormGroup = (dataItem:any) => new FormGroup({
'ALARM_ID' : new FormControl(dataItem.ALARM_ID  , ) ,
'ALARM_PRIORITY' : new FormControl(dataItem.ALARM_PRIORITY  , ) ,
'SEVERITY' : new FormControl(dataItem.SEVERITY  , ) ,
'ALARM_STATE' : new FormControl(dataItem.ALARM_STATE  , ) ,
'CUURNET_VALUE' : new FormControl(dataItem.CUURNET_VALUE  , ) ,
'EVENT_TIME' : new FormControl(dataItem.EVENT_TIME  , ) ,
'LAST_VALUE_EXCEEDED' : new FormControl(dataItem.LAST_VALUE_EXCEEDED  , ) ,
'IN_ALARM_TIME' : new FormControl(dataItem.IN_ALARM_TIME  , ) ,
'TAG_1_VALUE' : new FormControl(dataItem.TAG_1_VALUE  , ) ,
'ACKNOWLDGE_TIME' : new FormControl(dataItem.ACKNOWLDGE_TIME  , ) ,
'TAG_2_VALUE' : new FormControl(dataItem.TAG_2_VALUE  , ) ,
'OUT_OF_ALARM_TIME' : new FormControl(dataItem.OUT_OF_ALARM_TIME  , ) ,
'TAG_3_VALUE' : new FormControl(dataItem.TAG_3_VALUE  , ) ,
'CONDITION_NAME' : new FormControl(dataItem.CONDITION_NAME  , ) ,
'TAG_4_VALUE' : new FormControl(dataItem.TAG_4_VALUE  , ) ,
'EVENT_CATEGORY' : new FormControl(dataItem.EVENT_CATEGORY  , ) ,
'ALARM_COUNT' : new FormControl(dataItem.ALARM_COUNT  , ) ,
'ALARM_CLASS' : new FormControl(dataItem.ALARM_CLASS  , ) ,
'ALARM_AREA' : new FormControl(dataItem.ALARM_AREA  , ) ,
'SERVER_NAME' : new FormControl(dataItem.SERVER_NAME  , ) ,
'ALARM_GROUP' : new FormControl(dataItem.ALARM_GROUP  , ) ,
'ALARM_NAME' : new FormControl(dataItem.ALARM_NAME  , ) ,
'ALARM_MESSAGE' : new FormControl(dataItem.ALARM_MESSAGE  , ) ,
'ALARM_SHORT_NAME' : new FormControl(dataItem.ALARM_SHORT_NAME  , ) 
});

declare function getParamConfig():any;
@Component({
  selector: 'app-scd-scd-alarm-event-form',
  encapsulation: ViewEncapsulation.None,
  templateUrl: './scd-scd-alarm-event-form.component.html',
  styleUrls: ['./scd-scd-alarm-event-form.component.scss'],
  standalone: false
})


export class ScdAlarmEventScdScdAlarmEventFormFormComponent {
  @ViewChild("tabstrip") public tabstrip: TabStripComponent;
  public title =  this.starServices.getNLS([],"SCD_SCD_ALARM_EVENT_FORM.scdalarmEventScdScdAlarmEventForm.component_title","SCD ALARM EVENT FORM");
  public compTitleMsg =  "SCD_SCD_ALARM_EVENT_FORM.scdalarmEventScdScdAlarmEventForm";
  public routineName = "ScdAlarmEventScdScdAlarmEventFormForm";
  private insertCMD = "INSERT_SCD_ALARM_EVENT";
  private updateCMD = "UPDATE_SCD_ALARM_EVENT";
  private deleteCMD =   "DELETE_SCD_ALARM_EVENT";
  private getCMD = "GET_SCD_ALARM_EVENT_QUERY";

  public value: Date = new Date(2019, 5, 1, 22);
  public format: string = 'MM/dd/yyyy HH:mm';
  public active = false;

  public  form!: FormGroup; 
  public PDFfileName = this.title + ".PDF";
  public componentConfig: componentConfigDef;
  public componentConfig_output: componentConfigDef;
  public editableMode = false;
  private CurrentRec = 0;
  public  executeQueryresult:any;
  public isSearch!: boolean;
  public isChild: boolean = false;
  public isChildMaster: boolean = false;
  public isMaster: boolean = false;
  public isSearchScreen:boolean = false;
  public  isALARM_IDEnable : boolean = true;

  public FORM_TRIGGER_FAILURE:any;
  public NOTFOUND:any;
  public disableEmitSave = false;
  public disableEmitReadCompleted = false;
  public children = ["any"];

  public action = "";
  private Body:any =[];
  public isNew!: boolean;
  public primarKeyReadOnlyArr = {isALARM_IDreadOnly : false};  
  public paramConfig;
  private masterKeyArr = [];
  private masterKeyNameArr = [];
  public  masterKey="";
  public masterKeyName ="ALARM_ID";
  public WhereClause = "";
  public OrderByClause = "";
  
  public formattedWhere:any = null;  
  public  submitted =  false;
  public masterParams:any;
  public alignment: TabAlignment = 'start';
  public isPhonePortrait = false;
  public compSelector = 'app-scd-scd-alarm-event-form';
  public PK_AUTO = 'ALARM_ID';
  public customerFacing = false;
  public FormStepsArr = [] ;
public labelALARM_IDTop=false;
public labelALARM_IDVisible=true;
public labelALARM_PRIORITYTop=false;
public labelALARM_PRIORITYVisible=true;
public labelSEVERITYTop=false;
public labelSEVERITYVisible=true;
public labelALARM_STATETop=false;
public labelALARM_STATEVisible=true;
public labelCUURNET_VALUETop=false;
public labelCUURNET_VALUEVisible=true;
public labelEVENT_TIMETop=false;
public labelEVENT_TIMEVisible=true;
public labelLAST_VALUE_EXCEEDEDTop=false;
public labelLAST_VALUE_EXCEEDEDVisible=true;
public labelIN_ALARM_TIMETop=false;
public labelIN_ALARM_TIMEVisible=true;
public labelTAG_1_VALUETop=false;
public labelTAG_1_VALUEVisible=true;
public labelACKNOWLDGE_TIMETop=false;
public labelACKNOWLDGE_TIMEVisible=true;
public labelTAG_2_VALUETop=false;
public labelTAG_2_VALUEVisible=true;
public labelOUT_OF_ALARM_TIMETop=false;
public labelOUT_OF_ALARM_TIMEVisible=true;
public labelTAG_3_VALUETop=false;
public labelTAG_3_VALUEVisible=true;
public labelCONDITION_NAMETop=false;
public labelCONDITION_NAMEVisible=true;
public labelTAG_4_VALUETop=false;
public labelTAG_4_VALUEVisible=true;
public labelEVENT_CATEGORYTop=false;
public labelEVENT_CATEGORYVisible=true;
public labelALARM_COUNTTop=false;
public labelALARM_COUNTVisible=true;
public labelALARM_CLASSTop=false;
public labelALARM_CLASSVisible=true;
public labelALARM_AREATop=false;
public labelALARM_AREAVisible=true;
public labelSERVER_NAMETop=false;
public labelSERVER_NAMEVisible=true;
public labelALARM_GROUPTop=false;
public labelALARM_GROUPVisible=true;
public labelALARM_NAMETop=false;
public labelALARM_NAMEVisible=true;
public labelALARM_MESSAGETop=false;
public labelALARM_MESSAGEVisible=true;
public labelALARM_SHORT_NAMETop=false;
public labelALARM_SHORT_NAMEVisible=true;

public visibleALARM_ID = false;
public visibleALARM_PRIORITY = true;
public visibleSEVERITY = true;
public visibleALARM_STATE = true;
public visibleCUURNET_VALUE = true;
public visibleEVENT_TIME = true;
public visibleLAST_VALUE_EXCEEDED = true;
public visibleIN_ALARM_TIME = true;
public visibleTAG_1_VALUE = true;
public visibleACKNOWLDGE_TIME = true;
public visibleTAG_2_VALUE = true;
public visibleOUT_OF_ALARM_TIME = true;
public visibleTAG_3_VALUE = true;
public visibleCONDITION_NAME = true;
public visibleTAG_4_VALUE = true;
public visibleEVENT_CATEGORY = true;
public visibleALARM_COUNT = true;
public visibleALARM_CLASS = true;
public visibleALARM_AREA = true;
public visibleSERVER_NAME = true;
public visibleALARM_GROUP = true;
public visibleALARM_NAME = true;
public visibleALARM_MESSAGE = true;
public visibleALARM_SHORT_NAME = false;

public disableALARM_ID = false;
public disableALARM_PRIORITY = false;
public disableSEVERITY = false;
public disableALARM_STATE = false;
public disableCUURNET_VALUE = false;
public disableEVENT_TIME = false;
public disableLAST_VALUE_EXCEEDED = false;
public disableIN_ALARM_TIME = false;
public disableTAG_1_VALUE = false;
public disableACKNOWLDGE_TIME = false;
public disableTAG_2_VALUE = false;
public disableOUT_OF_ALARM_TIME = false;
public disableTAG_3_VALUE = false;
public disableCONDITION_NAME = false;
public disableTAG_4_VALUE = false;
public disableEVENT_CATEGORY = false;
public disableALARM_COUNT = false;
public disableALARM_CLASS = false;
public disableALARM_AREA = false;
public disableSERVER_NAME = false;
public disableALARM_GROUP = false;
public disableALARM_NAME = false;
public disableALARM_MESSAGE = false;
public disableALARM_SHORT_NAME = false;


  
  //@Input()  
  public showToolBar = false;
  @Output() readCompletedOutput: EventEmitter<any> = new EventEmitter();
  @Output() clearCompletedOutput: EventEmitter<any> = new EventEmitter();
  @Output() saveCompletedOutput: EventEmitter<any> = new EventEmitter();
  @Output() formValidationChangedOutput: EventEmitter<boolean> = new EventEmitter();
  @Output() setComponentConfig_Output: EventEmitter<any> = new EventEmitter();
  @Output() valueChange = new EventEmitter<string>();

   constructor(public starlib1: Starlib1,public router: Router,public intl: IntlService, 
    public responsive: BreakpointObserver, 
   private starNotify: StarNotifyService,  
    public starServices: starServices
   ) {
      this.router = router;
      this.componentConfig = new componentConfigDef(); 
      this.componentConfig_output = new componentConfigDef(); 
      this.paramConfig = getParamConfig();
      this.userLang =  this.paramConfig.userLang.toUpperCase() ;
      this.componentConfig.queryable  = true;
      this.componentConfig.navigable = true;
      this.componentConfig.insertable = true;
      this.componentConfig.removeable = true;
      this.componentConfig.updateable = false;       
      this.componentConfig.showToolBar = false;
    //  this.componentConfig.enabled = false;

  }
  private componentConfigChangeEvent!: Subscription;
  public ngAfterViewInit() {
    this.starServices.setRTL();
    this.disableFields();
    this.WHEN_NEW_FORM_INSTANCE();
    
  }
  public Comp_Config!: componentConfigDef;
   async ngOnInit() {
     this.Comp_Config = new componentConfigDef();
      this.Comp_Config.isChild = true;

        this.responsive
      .observe([Breakpoints.HandsetPortrait])
      .subscribe((state: BreakpointState) => {
        
        this.isPhonePortrait = false;
        if (state.matches) {
           this.isPhonePortrait = true;
        }
        
      });


    this.form = createFormGroup(
        this.formInitialValues
    );
    //this.executeQuery (this.form);
    
    //let Choice_cd = this.starlib1.get_application_property(this, 'Current_Form');
    //let P_Form_Ver = '1.0';
    // await this.starlib1.invoke_form(this.routineName);
    // await this.starlib1.global_program(Choice_cd, P_Form_Ver);

    

    this.onChanges();
    this.setlookupArrDef();
    this.form.reset(this.formInitialValues);
    //this.onNew(this.form); //Causes children to lose events. If needed add it in WHEN_NEW_FORM_INSTANCE

 // Subscribing the event.
    this.componentConfigChangeEvent = this.starNotify.subscribeEvent<componentConfigDef>('componentConfigDef', componentConfig => {
      if (componentConfig.eventFrom != this.compSelector) {
         if (componentConfig.eventTo.includes(this.compSelector)|| componentConfig.eventTo.includes("any"))  {
            this.handleComponentConfig(componentConfig);
         }
      }
   });


    //this.PRE_BLOCK();
    this.AttDwnUrl = this.starServices.SERVER_URL + "/api/att?action=download&username=" + this.starServices.sessionParams['USERNAME'].toLowerCase() + "&name=";

  this.form.markAllAsTouched()
    setTimeout(() => {
      this.formValidationChangedOutput.emit(this.form.valid)
    }, 100)
  // Watch form changes to update isDirty in componentConfig
  this.form.valueChanges.subscribe(() => {
    this.ON_CHANGE();
    
    if (this.componentConfig_output) {
      const wasDirty = this.componentConfig_output.isDirty;
      this.componentConfig_output = new componentConfigDef();
      this.componentConfig_output.isDirty = this.form.dirty;
      
      // Only emit if state changed
      if (wasDirty !== this.componentConfig_output.isDirty) {
        console.log('onCloseWindowDebug:Form dirty state changed:', this.form.dirty, this.componentConfig_output.isDirty);
        this.emitcomponentConfig_output();
      }
    }
  });

  }
  private emitcomponentConfig_output(): void {
  if (this.componentConfig_output) {
    this.componentConfig_output.eventFrom = this.compSelector;
    
    console.log('onCloseWindowDebug:Emitting componentConfig_output:', this.componentConfig_output);
    this.setComponentConfig_Output.emit(this.componentConfig_output);
  }
}
  public ngOnDestroy(): void {
    // Unsubscribe the event once not needed.
    if (typeof this.componentConfigChangeEvent !== "undefined") this.componentConfigChangeEvent.unsubscribe();
 }

  callStarNotify(componentConfig:any) {
    componentConfig.eventFrom = this.compSelector;
    this.starNotify.sendEvent<componentConfigDef>('componentConfigDef', componentConfig);
  }

  private formInitialValues:any =   new scdalarmEventScdScdAlarmEventForm();   
    @Input() public set detail_Input(form: any) {
       if (typeof form != "undefined"){
        this.isSearch = true;
        this.executeQuery(form);
        this.isChild = true;
      }
      /*
    if (this.paramConfig.DEBUG_FLAG) console.log('detail_Input ScdAlarmEventScdScdAlarmEventFormForm form.ALARM_ID :' + form.ALARM_ID);
    if ( (form.ALARM_ID != "") &&   (typeof form.ALARM_ID != "undefined"))
    {
      this.masterKey = form.ALARM_ID;
      
      this.isSearch = true;
      this.executeQuery(form);
      this.isChild = true;
      //this.showToolBar = false;
    }
    else
    {
      
      if (typeof this.form != "undefined")
      {
        //this.isChild = false;
         this.form.reset();
        this.masterKey = "";
        
      }
    }
    */
  }
  @Input() public set executeQueryInput( form: any) {
    if ( (typeof form != "undefined") &&   (typeof form.ALARM_ID != "undefined") &&   (form.ALARM_ID != ""))
    {
      
      this.isSearch = true;
      this.executeQuery(form);
      this.isChild = true;
      //this.showToolBar = false;
    }
    else
    {
      
      if (typeof this.form != "undefined")
      {
        //this.isChild = false;
        this.form.reset();
        this.masterKey = "";
      }
    }
  }

  get f():any { return this.form.controls; }
  public formRec;
   async callBackFunction(data:any) {
    if (this.paramConfig.DEBUG_FLAG) console.log("inside callBackFunction:data:", data);
     this.form.markAllAsTouched()
    setTimeout(() => {
      this.formValidationChangedOutput.emit(this.form.valid)
    }, 100)
    this.myFiles = [[]];
    this.filesDeleted = [[]];
    this.img_gallery = [[]];
    this.starServices.callGetSaveAttachemts("fetch", data,this);
    this.starServices.callGetSaveWebCam("fetch", data,this);
    if (typeof data !== "undefined") {
      this.formRec = data;

    setTimeout(() => {
       this.update_svgicons(data);
    });
      await this.POST_QUERY(data);
      await this.starServices.att_img_populateArrs(data,this);
      //this.form.markAsPristine();
      //this.form.markAsUntouched();
      //this.commonCallStarNotify(data);

      
    }
  }async  commonCallStarNotify(masterParams){
    await this.starServices.sleep(200);
    let componentConfig = new componentConfigDef();
      componentConfig.eventTo = this.children;
      componentConfig.masterParams = masterParams;
      this.callStarNotify(componentConfig);
   }

    async executeQuery( form: any ) {
      if (typeof form == "undefined")
        return;
     await this.PRE_QUERY(form);
     if (this.FORM_TRIGGER_FAILURE == true)
         return;
    if (this.isSearchScreen == true){
      console.log("isSearchScreen:form.value:",form )
      let Page = this.starServices.formatWhere(form);
      console.log("isSearchScreen:Page:",Page )
      this.readCompletedOutput.emit(Page);
      return;
    }
    if ( (this.WhereClause != "") && (this.isSearch != true) )
    {
      this.formattedWhere = this.WhereClause ;
      this.isSearch = true;
    }
    let formGroup = createFormGroup(this.formInitialValues);
    let newForm = {...form}
    this.starServices.removeNonValidColumns(newForm,formGroup.value);
    this.starServices.executeQuery_form(newForm, this); // Fuad: this should be form, and not this.form.getRawValue()
  }

  private addToBody(NewVal:any){
    this.Body.push(NewVal);
  }

  public onCancel(e:any): void {
    this.starServices.onCancel_form ( e , this);
  }
   async fetchLookupsCallBack() {
    //  this.FormStepsArr.forEach(item => {
    //  (item as any).visible = true;
    //});
    let nextTab = 1;
    if (typeof this.tabstrip != "undefined"){
       this.tabstrip.selectTab(nextTab);
    }
    this.starServices.callltransformForTreeView(this);
      if (this.paramConfig.DEBUG_FLAG) console.log("this.lookupArrDef:", this.lookupArrDef)
      
   }

  public onNew(e:any): void {
    if (this.paramConfig.DEBUG_FLAG) console.log("this.masterKeyNameArr:", this.masterKeyNameArr, "this.masterKeyNameArr.length",this.masterKeyNameArr.length)
    if (this.masterKeyNameArr.length != 0)
    {
      for (let i = 0; i< this.masterKeyNameArr.length; i++){
        if (this.paramConfig.DEBUG_FLAG) console.log(this.masterKeyNameArr[i] + ":" + this.masterKeyArr[i])
        this.formInitialValues[this.masterKeyNameArr[i]] = this.masterKeyArr[i];
      }
    }
    else
    {
      if (this.paramConfig.DEBUG_FLAG) console.log(this.masterKeyName + this.masterKey)
      this.formInitialValues[this.masterKeyName] = this.masterKey;
    }

    this.starServices.onNew_form ( e , this);
    this.setRequired();
    this.setInitialValues();
    this.WHEN_CREATE_RECORD();
    //this.KEY_CRREC();
    this.form.markAllAsTouched();
    this.formValidationChangedOutput.emit(this.form.valid);


  }
   public setInitialValues() {
    
  
    //this.form.patchValue({ 'GSM_OPERATOR': 'N' });
    this.form.markAsPristine();
    this.form.markAsUntouched();

   }
   public setRequired() {
   //this.form.controls['GOVERNATE'].setValidators([Validators.required]);
   }



  async onRemove( form:any) {
    await this.PRE_DELETE(form.value);
    //await this.KEY_DELREC();
     if (this.FORM_TRIGGER_FAILURE) 
       return;

    this.starServices.onRemove_form(form,this);
  }

  async  enterQuery (form : any){
    
    this.starServices.enterQuery_form ( form, this);

    await this.KEY_ENTQRY();
  }

    async callBackPost_Insert(NewVal:any) {
      if (this.paramConfig.DEBUG_FLAG) console.log("callBackPost_Insert:",  " NewVal:", NewVal)
      //this.commonCallStarNotify(NewVal);
      if (this.FORM_TRIGGER_FAILURE) 
      {
         this.starServices.endTrans(this, false);
         return;
      }
      this.Comp_Config = new componentConfigDef();
      this.Comp_Config.masterSaved = NewVal;
      this.Comp_Config.masterKeyArr =  [NewVal['ALARM_ID']];
      this.Comp_Config.masterKeyNameArr =  ["ALARM_ID"];
         
       await this.POST_INSERT(NewVal);
      if (this.FORM_TRIGGER_FAILURE) 
      {
         this.starServices.endTrans(this, false);
         return;
      }

      if (this.paramConfig.DEBUG_FLAG) console.log("testing  post POST_INSERT : ", this.FORM_TRIGGER_FAILURE)
      if (!this.FORM_TRIGGER_FAILURE) {
        // Fuad: emit already taking place in starlib service
         //this.saveCompletedOutput.emit(this.form.getRawValue());
      }
   }
   async callBackPost_Update( NewVal:any) {
      if (this.paramConfig.DEBUG_FLAG) console.log("callBackPost_Update:",  " NewVal:", NewVal);
      //this.commonCallStarNotify(NewVal);
      await this.POST_UPDATE(NewVal);
   }

   async callBackPost_Remove( NewVal:any) {
      if (this.paramConfig.DEBUG_FLAG) console.log("callBackPost_Remove:",  " NewVal:", NewVal);
      //this.commonCallStarNotify("");
      await this.POST_DELETE(NewVal);
   }
  
   async saveChanges(form: any) {
      this.FORM_TRIGGER_FAILURE = false;
      this.Body = [];
        
     


         this.form.markAllAsTouched();
   
          await this.WHEN_VALIDATE_RECORD(form.value);
         if (this.FORM_TRIGGER_FAILURE)
            return;

      //this.starServices.beginTrans();

      if (this.isNew == true) {
        //Add Key Fields
         for (let i=0;i< this.masterKeyArr.length;i++){
          console.log("NoValidData:check:", typeof form.value[this.masterKeyNameArr[i]]);
          if (typeof form.value[this.masterKeyNameArr[i]] != "undefined" 
            && (form.value[this.masterKeyNameArr[i]] == ""
            || form.value[this.masterKeyNameArr[i]] == null)){
            let object= {}
            object[this.masterKeyNameArr[i]] = this.masterKeyArr[i];
            form.patchValue(object);
            }
         }
         this.disableEmitSave = true;
          await this.PRE_INSERT(form.value);
         if (this.FORM_TRIGGER_FAILURE){
            this.starServices.endTrans(this, false);
            return;
         }

      }
      else {
       
             await this.PRE_UPDATE(form.value);
         if (this.FORM_TRIGGER_FAILURE){
            this.starServices.endTrans(this, false);
            return;
         }

      }
      if (this.form.valid == false && this.form.dirty == true){
         let invalid = this.starServices.getInvalidControls(this);
          this.FORM_TRIGGER_FAILURE = true;
          this.starServices.endTrans(this, false);
          return;
      }

     
      if (!this.FORM_TRIGGER_FAILURE) {
	        await this.KEY_COMMIT();
	      if (this.FORM_TRIGGER_FAILURE == true){
		this.starServices.endTrans(this, false);
		 return;
		}
         this.starServices.callGetSaveAttachemts("save","",this);
         this.starServices.callGetSaveWebCam("save","",this);
         let form1 = this.starServices.stringifyMultiSelectFields(this,form);
         this.starServices.saveChanges_form(form1, this);
      }

   }


  public goRecord ( target:any): void{
    this.starServices.goRecord ( target, this);
  }

public userLang = "EN" ; 
public lookupArrDef:any =[];
public setlookupArrDef(){
this.lookupArrDef =[];
 if (this.lookupArrDef.length > 0)
   this.starServices.fetchLookups(this, this.lookupArrDef);
}

onChanges(): void {
this.form.get('ALARM_ID').valueChanges.subscribe(val => {
});
this.form.get('ALARM_PRIORITY').valueChanges.subscribe(val => {
});
this.form.get('SEVERITY').valueChanges.subscribe(val => {
});
this.form.get('ALARM_STATE').valueChanges.subscribe(val => {
});
this.form.get('CUURNET_VALUE').valueChanges.subscribe(val => {
});
this.form.get('LAST_VALUE_EXCEEDED').valueChanges.subscribe(val => {
});
this.form.get('TAG_1_VALUE').valueChanges.subscribe(val => {
});
this.form.get('TAG_2_VALUE').valueChanges.subscribe(val => {
});
this.form.get('TAG_3_VALUE').valueChanges.subscribe(val => {
});
this.form.get('CONDITION_NAME').valueChanges.subscribe(val => {
});
this.form.get('TAG_4_VALUE').valueChanges.subscribe(val => {
});
this.form.get('EVENT_CATEGORY').valueChanges.subscribe(val => {
});
this.form.get('ALARM_COUNT').valueChanges.subscribe(val => {
});
this.form.get('ALARM_CLASS').valueChanges.subscribe(val => {
});
this.form.get('ALARM_AREA').valueChanges.subscribe(val => {
});
this.form.get('SERVER_NAME').valueChanges.subscribe(val => {
});
this.form.get('ALARM_GROUP').valueChanges.subscribe(val => {
});
this.form.get('ALARM_NAME').valueChanges.subscribe(val => {
});
this.form.get('ALARM_MESSAGE').valueChanges.subscribe(val => {
});
this.form.get('ALARM_SHORT_NAME').valueChanges.subscribe(val => {
});
}


public printScreen(){
  window.print();
}
  disableForm(){
    let controlNames = Object.keys(this.form.controls);
    //console.log("controlNames:", controlNames);
    controlNames.forEach(name => {
      this.form.get(name).disable();
      let id = "disable" + name;
      let status = this[id];     
      if (status !== '' && status == false)
        this.form.get(name).enable();
    });
  }
  disableFields(){
    let controlNames = Object.keys(this.form.controls);
     controlNames.forEach(name => {
      //console.log("disableFields name:", name);
      let id = "disable" + name;
      let status = this[id];     
       //console.log("disableFields id:", id, " status:", status);
      if (status == true)
        this.form.get(name).disable();
      else        
        this.form.get(name).enable();
    });
  }
  public onComponentConfig_Output(ComponentConfig)
  {
    if (typeof ComponentConfig !== 'undefined'){
      this.WHEN_OUTPUT(ComponentConfig);
    }
  }
async WHEN_OUTPUT(ComponentConfig){
    
}
  public handleComponentConfig(ComponentConfig:any) {
    if (typeof ComponentConfig !== "undefined") {
      if (this.paramConfig.DEBUG_FLAG) console.log("ScdAlarmEventScdScdAlarmEventFormForm ComponentConfig:", {...ComponentConfig});

      this.componentConfig = this.starServices.setComponentConfig(ComponentConfig, this.componentConfig);
      this.WHEN_NOTIFY(ComponentConfig);
      if (this.componentConfig.enabled == false) {
        this.disableForm();
      }
      if (ComponentConfig.isMaster == true)
        this.isMaster = true;
      if (ComponentConfig.isSearchScreen == true){
        this.isSearchScreen = true;
        this.isSearch = true;
      }

      
    
      if (ComponentConfig.masterKey != null) {

        this.masterKey = ComponentConfig.masterKey;
      }
      if (ComponentConfig.masterKeyArr != null) {
        this.masterKeyArr = ComponentConfig.masterKeyArr;
      }
      if (ComponentConfig.masterKeyNameArr != null) {
        this.masterKeyNameArr = ComponentConfig.masterKeyNameArr;
      }
      if (ComponentConfig.newRec != null) {
        if (this.componentConfig.insertable){
          this.form.reset(this.formInitialValues);
          this.onNew(this.form);
          this.form.markAsDirty();
        }
      }
      if (ComponentConfig.masterSaved != null) {
        this.saveChanges(this.form);
        ComponentConfig.masterSaved = null;
      }
      if (ComponentConfig.masterParams != null) {
        this.masterParams = ComponentConfig.masterParams;
      }

      if (ComponentConfig.formattedWhere != null) {
        this.formattedWhere = ComponentConfig.formattedWhere;
        this.isSearch = true;
        let formGroup = createFormGroup(this.formInitialValues);
        this.executeQuery(formGroup);

      }
      if (ComponentConfig.masterReadCompleted != null) {
        this.isSearch = false;
        this.isChildMaster = true;
        //this.isChild = true; Causing problems to master if it has a master and a child
        this.executeQuery(this.form.getRawValue())
      }
      if (ComponentConfig.clearComponent == true) {
        this.onCancel(this.form)
      }
      if ( ComponentConfig.isChild == true)
      {
          this.isChild = true;
      }
      if (ComponentConfig.languageChanged != null) {
        if (this.userLang != ComponentConfig.languageChanged) {
          this.userLang =  ComponentConfig.languageChanged;
          this.setlookupArrDef();
        }
      }
      if (typeof this.form != "undefined") {
            this.formValidationChangedOutput.emit(this.form.status == "DISABLED" ? true :this.form.valid)
            this.form.statusChanges.subscribe(() => {
              this.formValidationChangedOutput.emit(this.form.status == "DISABLED" ? true :this.form.valid)
            })
          }
      
    }

  }
  @Input() public set setComponentConfig_Input(ComponentConfig: componentConfigDef) {
    this.handleComponentConfig(ComponentConfig);


  }
  async WHEN_NOTIFY(ComponentConfig){
    
  }
  async WHEN_NEW_FORM_INSTANCE(){
    	if (!this.isChild){
		this.executeQuery(this.form.value);
	}

    
  }
  async WHEN_CREATE_RECORD(){
    

  }
   KEY_ENTQRY(){
    

  }
   KEY_DELREC(){
    

  }
   async WHEN_VALIDATE_RECORD(formGroup){
    

  }
  async  PRE_UPDATE(formGroup){

  }
  async  POST_UPDATE(formGroup){
    
    
  }
  async KEY_COMMIT(){
   

}
async ON_CHANGE(){
  
}
 async ON_CLICK(formGroup){
     

}
  async  PRE_INSERT(formGroup){
    
    
  }
  async  POST_INSERT(formGroup){
    
   
  }
  async  PRE_QUERY (formGroup){
    
   
  }
  async  POST_QUERY(formGroup){
    
    
  }
  async  PRE_DELETE(formGroup:any){
    

  }
  async POST_DELETE(formGroup:any){
    

  }



async WHEN_VALIDATE_ITEM_ALARM_ID(value) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.form.controls['ALARM_ID'] != "undefined" ) 
      this.form.controls['ALARM_ID'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.form.controls['ALARM_ID'] != "undefined" ) 
     this.form.get('ALARM_ID').updateValueAndValidity();
 this.form.updateValueAndValidity(); 
 }

 async ON_CLICK_ALARM_ID(event){

}

async WHEN_VALIDATE_ITEM_ALARM_PRIORITY(value) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.form.controls['ALARM_PRIORITY'] != "undefined" ) 
      this.form.controls['ALARM_PRIORITY'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.form.controls['ALARM_PRIORITY'] != "undefined" ) 
     this.form.get('ALARM_PRIORITY').updateValueAndValidity();
 this.form.updateValueAndValidity(); 
 }

 async ON_CLICK_ALARM_PRIORITY(event){

}

async WHEN_VALIDATE_ITEM_SEVERITY(value) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.form.controls['SEVERITY'] != "undefined" ) 
      this.form.controls['SEVERITY'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.form.controls['SEVERITY'] != "undefined" ) 
     this.form.get('SEVERITY').updateValueAndValidity();
 this.form.updateValueAndValidity(); 
 }

 async ON_CLICK_SEVERITY(event){

}

async WHEN_VALIDATE_ITEM_ALARM_STATE(value) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.form.controls['ALARM_STATE'] != "undefined" ) 
      this.form.controls['ALARM_STATE'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.form.controls['ALARM_STATE'] != "undefined" ) 
     this.form.get('ALARM_STATE').updateValueAndValidity();
 this.form.updateValueAndValidity(); 
 }

 async ON_CLICK_ALARM_STATE(event){

}

async WHEN_VALIDATE_ITEM_CUURNET_VALUE(value) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.form.controls['CUURNET_VALUE'] != "undefined" ) 
      this.form.controls['CUURNET_VALUE'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.form.controls['CUURNET_VALUE'] != "undefined" ) 
     this.form.get('CUURNET_VALUE').updateValueAndValidity();
 this.form.updateValueAndValidity(); 
 }

 async ON_CLICK_CUURNET_VALUE(event){

}

async WHEN_VALIDATE_ITEM_EVENT_TIME(value) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.form.controls['EVENT_TIME'] != "undefined" ) 
      this.form.controls['EVENT_TIME'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.form.controls['EVENT_TIME'] != "undefined" ) 
     this.form.get('EVENT_TIME').updateValueAndValidity();
 this.form.updateValueAndValidity(); 
 }

 async ON_CLICK_EVENT_TIME(event){

}

async WHEN_VALIDATE_ITEM_LAST_VALUE_EXCEEDED(value) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.form.controls['LAST_VALUE_EXCEEDED'] != "undefined" ) 
      this.form.controls['LAST_VALUE_EXCEEDED'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.form.controls['LAST_VALUE_EXCEEDED'] != "undefined" ) 
     this.form.get('LAST_VALUE_EXCEEDED').updateValueAndValidity();
 this.form.updateValueAndValidity(); 
 }

 async ON_CLICK_LAST_VALUE_EXCEEDED(event){

}

async WHEN_VALIDATE_ITEM_IN_ALARM_TIME(value) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.form.controls['IN_ALARM_TIME'] != "undefined" ) 
      this.form.controls['IN_ALARM_TIME'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.form.controls['IN_ALARM_TIME'] != "undefined" ) 
     this.form.get('IN_ALARM_TIME').updateValueAndValidity();
 this.form.updateValueAndValidity(); 
 }

 async ON_CLICK_IN_ALARM_TIME(event){

}

async WHEN_VALIDATE_ITEM_TAG_1_VALUE(value) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.form.controls['TAG_1_VALUE'] != "undefined" ) 
      this.form.controls['TAG_1_VALUE'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.form.controls['TAG_1_VALUE'] != "undefined" ) 
     this.form.get('TAG_1_VALUE').updateValueAndValidity();
 this.form.updateValueAndValidity(); 
 }

 async ON_CLICK_TAG_1_VALUE(event){

}

async WHEN_VALIDATE_ITEM_ACKNOWLDGE_TIME(value) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.form.controls['ACKNOWLDGE_TIME'] != "undefined" ) 
      this.form.controls['ACKNOWLDGE_TIME'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.form.controls['ACKNOWLDGE_TIME'] != "undefined" ) 
     this.form.get('ACKNOWLDGE_TIME').updateValueAndValidity();
 this.form.updateValueAndValidity(); 
 }

 async ON_CLICK_ACKNOWLDGE_TIME(event){

}

async WHEN_VALIDATE_ITEM_TAG_2_VALUE(value) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.form.controls['TAG_2_VALUE'] != "undefined" ) 
      this.form.controls['TAG_2_VALUE'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.form.controls['TAG_2_VALUE'] != "undefined" ) 
     this.form.get('TAG_2_VALUE').updateValueAndValidity();
 this.form.updateValueAndValidity(); 
 }

 async ON_CLICK_TAG_2_VALUE(event){

}

async WHEN_VALIDATE_ITEM_OUT_OF_ALARM_TIME(value) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.form.controls['OUT_OF_ALARM_TIME'] != "undefined" ) 
      this.form.controls['OUT_OF_ALARM_TIME'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.form.controls['OUT_OF_ALARM_TIME'] != "undefined" ) 
     this.form.get('OUT_OF_ALARM_TIME').updateValueAndValidity();
 this.form.updateValueAndValidity(); 
 }

 async ON_CLICK_OUT_OF_ALARM_TIME(event){

}

async WHEN_VALIDATE_ITEM_TAG_3_VALUE(value) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.form.controls['TAG_3_VALUE'] != "undefined" ) 
      this.form.controls['TAG_3_VALUE'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.form.controls['TAG_3_VALUE'] != "undefined" ) 
     this.form.get('TAG_3_VALUE').updateValueAndValidity();
 this.form.updateValueAndValidity(); 
 }

 async ON_CLICK_TAG_3_VALUE(event){

}

async WHEN_VALIDATE_ITEM_CONDITION_NAME(value) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.form.controls['CONDITION_NAME'] != "undefined" ) 
      this.form.controls['CONDITION_NAME'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.form.controls['CONDITION_NAME'] != "undefined" ) 
     this.form.get('CONDITION_NAME').updateValueAndValidity();
 this.form.updateValueAndValidity(); 
 }

 async ON_CLICK_CONDITION_NAME(event){

}

async WHEN_VALIDATE_ITEM_TAG_4_VALUE(value) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.form.controls['TAG_4_VALUE'] != "undefined" ) 
      this.form.controls['TAG_4_VALUE'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.form.controls['TAG_4_VALUE'] != "undefined" ) 
     this.form.get('TAG_4_VALUE').updateValueAndValidity();
 this.form.updateValueAndValidity(); 
 }

 async ON_CLICK_TAG_4_VALUE(event){

}

async WHEN_VALIDATE_ITEM_EVENT_CATEGORY(value) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.form.controls['EVENT_CATEGORY'] != "undefined" ) 
      this.form.controls['EVENT_CATEGORY'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.form.controls['EVENT_CATEGORY'] != "undefined" ) 
     this.form.get('EVENT_CATEGORY').updateValueAndValidity();
 this.form.updateValueAndValidity(); 
 }

 async ON_CLICK_EVENT_CATEGORY(event){

}

async WHEN_VALIDATE_ITEM_ALARM_COUNT(value) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.form.controls['ALARM_COUNT'] != "undefined" ) 
      this.form.controls['ALARM_COUNT'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.form.controls['ALARM_COUNT'] != "undefined" ) 
     this.form.get('ALARM_COUNT').updateValueAndValidity();
 this.form.updateValueAndValidity(); 
 }

 async ON_CLICK_ALARM_COUNT(event){

}

async WHEN_VALIDATE_ITEM_ALARM_CLASS(value) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.form.controls['ALARM_CLASS'] != "undefined" ) 
      this.form.controls['ALARM_CLASS'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.form.controls['ALARM_CLASS'] != "undefined" ) 
     this.form.get('ALARM_CLASS').updateValueAndValidity();
 this.form.updateValueAndValidity(); 
 }

 async ON_CLICK_ALARM_CLASS(event){

}

async WHEN_VALIDATE_ITEM_ALARM_AREA(value) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.form.controls['ALARM_AREA'] != "undefined" ) 
      this.form.controls['ALARM_AREA'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.form.controls['ALARM_AREA'] != "undefined" ) 
     this.form.get('ALARM_AREA').updateValueAndValidity();
 this.form.updateValueAndValidity(); 
 }

 async ON_CLICK_ALARM_AREA(event){

}

async WHEN_VALIDATE_ITEM_SERVER_NAME(value) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.form.controls['SERVER_NAME'] != "undefined" ) 
      this.form.controls['SERVER_NAME'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.form.controls['SERVER_NAME'] != "undefined" ) 
     this.form.get('SERVER_NAME').updateValueAndValidity();
 this.form.updateValueAndValidity(); 
 }

 async ON_CLICK_SERVER_NAME(event){

}

async WHEN_VALIDATE_ITEM_ALARM_GROUP(value) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.form.controls['ALARM_GROUP'] != "undefined" ) 
      this.form.controls['ALARM_GROUP'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.form.controls['ALARM_GROUP'] != "undefined" ) 
     this.form.get('ALARM_GROUP').updateValueAndValidity();
 this.form.updateValueAndValidity(); 
 }

 async ON_CLICK_ALARM_GROUP(event){

}

async WHEN_VALIDATE_ITEM_ALARM_NAME(value) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.form.controls['ALARM_NAME'] != "undefined" ) 
      this.form.controls['ALARM_NAME'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.form.controls['ALARM_NAME'] != "undefined" ) 
     this.form.get('ALARM_NAME').updateValueAndValidity();
 this.form.updateValueAndValidity(); 
 }

 async ON_CLICK_ALARM_NAME(event){

}

async WHEN_VALIDATE_ITEM_ALARM_MESSAGE(value) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.form.controls['ALARM_MESSAGE'] != "undefined" ) 
      this.form.controls['ALARM_MESSAGE'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.form.controls['ALARM_MESSAGE'] != "undefined" ) 
     this.form.get('ALARM_MESSAGE').updateValueAndValidity();
 this.form.updateValueAndValidity(); 
 }

 async ON_CLICK_ALARM_MESSAGE(event){

}

async WHEN_VALIDATE_ITEM_ALARM_SHORT_NAME(value) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.form.controls['ALARM_SHORT_NAME'] != "undefined" ) 
      this.form.controls['ALARM_SHORT_NAME'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.form.controls['ALARM_SHORT_NAME'] != "undefined" ) 
     this.form.get('ALARM_SHORT_NAME').updateValueAndValidity();
 this.form.updateValueAndValidity(); 
 }

 async ON_CLICK_ALARM_SHORT_NAME(event){

}
 
 async onChange_ALARM_ID(event:any) { 
 var value = event.target.value; 
 if ((value == null) || (value == '')) 	
 	return;  
    this.FORM_TRIGGER_FAILURE = false;	
 await   this.WHEN_VALIDATE_ITEM_ALARM_ID(value); if ( this.FORM_TRIGGER_FAILURE) return; 
 this.formValidationChangedOutput.emit(this.form.valid); 
  
 } 
 async onChange_ALARM_PRIORITY(event:any) { 
 var value = event.target.value; 
 if ((value == null) || (value == '')) 	
 	return;  
    this.FORM_TRIGGER_FAILURE = false;	
 await   this.WHEN_VALIDATE_ITEM_ALARM_PRIORITY(value); if ( this.FORM_TRIGGER_FAILURE) return; 
 this.formValidationChangedOutput.emit(this.form.valid); 
  
 } 
 async onChange_SEVERITY(event:any) { 
 var value = event.target.value; 
 if ((value == null) || (value == '')) 	
 	return;  
    this.FORM_TRIGGER_FAILURE = false;	
 await   this.WHEN_VALIDATE_ITEM_SEVERITY(value); if ( this.FORM_TRIGGER_FAILURE) return; 
 this.formValidationChangedOutput.emit(this.form.valid); 
  
 } 
 async onChange_ALARM_STATE(event:any) { 
 var value = event.target.value; 
 if ((value == null) || (value == '')) 	
 	return;  
    this.FORM_TRIGGER_FAILURE = false;	
 await   this.WHEN_VALIDATE_ITEM_ALARM_STATE(value); if ( this.FORM_TRIGGER_FAILURE) return; 
 this.formValidationChangedOutput.emit(this.form.valid); 
  
 } 
 async onChange_CUURNET_VALUE(event:any) { 
 var value = event.target.value; 
 if ((value == null) || (value == '')) 	
 	return;  
    this.FORM_TRIGGER_FAILURE = false;	
 await   this.WHEN_VALIDATE_ITEM_CUURNET_VALUE(value); if ( this.FORM_TRIGGER_FAILURE) return; 
 this.formValidationChangedOutput.emit(this.form.valid); 
  
 } 
 async onValueChange_EVENT_TIME(value) { 
  this.FORM_TRIGGER_FAILURE = false;	
 await this.WHEN_VALIDATE_ITEM_EVENT_TIME(value); if ( this.FORM_TRIGGER_FAILURE) return; 
 this.formValidationChangedOutput.emit(this.form.valid); 
  
  } 
 async onChange_LAST_VALUE_EXCEEDED(event:any) { 
 var value = event.target.value; 
 if ((value == null) || (value == '')) 	
 	return;  
    this.FORM_TRIGGER_FAILURE = false;	
 await   this.WHEN_VALIDATE_ITEM_LAST_VALUE_EXCEEDED(value); if ( this.FORM_TRIGGER_FAILURE) return; 
 this.formValidationChangedOutput.emit(this.form.valid); 
  
 } 
 async onValueChange_IN_ALARM_TIME(value) { 
  this.FORM_TRIGGER_FAILURE = false;	
 await this.WHEN_VALIDATE_ITEM_IN_ALARM_TIME(value); if ( this.FORM_TRIGGER_FAILURE) return; 
 this.formValidationChangedOutput.emit(this.form.valid); 
  
  } 
 async onChange_TAG_1_VALUE(event:any) { 
 var value = event.target.value; 
 if ((value == null) || (value == '')) 	
 	return;  
    this.FORM_TRIGGER_FAILURE = false;	
 await   this.WHEN_VALIDATE_ITEM_TAG_1_VALUE(value); if ( this.FORM_TRIGGER_FAILURE) return; 
 this.formValidationChangedOutput.emit(this.form.valid); 
  
 } 
 async onValueChange_ACKNOWLDGE_TIME(value) { 
  this.FORM_TRIGGER_FAILURE = false;	
 await this.WHEN_VALIDATE_ITEM_ACKNOWLDGE_TIME(value); if ( this.FORM_TRIGGER_FAILURE) return; 
 this.formValidationChangedOutput.emit(this.form.valid); 
  
  } 
 async onChange_TAG_2_VALUE(event:any) { 
 var value = event.target.value; 
 if ((value == null) || (value == '')) 	
 	return;  
    this.FORM_TRIGGER_FAILURE = false;	
 await   this.WHEN_VALIDATE_ITEM_TAG_2_VALUE(value); if ( this.FORM_TRIGGER_FAILURE) return; 
 this.formValidationChangedOutput.emit(this.form.valid); 
  
 } 
 async onValueChange_OUT_OF_ALARM_TIME(value) { 
  this.FORM_TRIGGER_FAILURE = false;	
 await this.WHEN_VALIDATE_ITEM_OUT_OF_ALARM_TIME(value); if ( this.FORM_TRIGGER_FAILURE) return; 
 this.formValidationChangedOutput.emit(this.form.valid); 
  
  } 
 async onChange_TAG_3_VALUE(event:any) { 
 var value = event.target.value; 
 if ((value == null) || (value == '')) 	
 	return;  
    this.FORM_TRIGGER_FAILURE = false;	
 await   this.WHEN_VALIDATE_ITEM_TAG_3_VALUE(value); if ( this.FORM_TRIGGER_FAILURE) return; 
 this.formValidationChangedOutput.emit(this.form.valid); 
  
 } 
 async onChange_CONDITION_NAME(event:any) { 
 var value = event.target.value; 
 if ((value == null) || (value == '')) 	
 	return;  
    this.FORM_TRIGGER_FAILURE = false;	
 await   this.WHEN_VALIDATE_ITEM_CONDITION_NAME(value); if ( this.FORM_TRIGGER_FAILURE) return; 
 this.formValidationChangedOutput.emit(this.form.valid); 
  
 } 
 async onChange_TAG_4_VALUE(event:any) { 
 var value = event.target.value; 
 if ((value == null) || (value == '')) 	
 	return;  
    this.FORM_TRIGGER_FAILURE = false;	
 await   this.WHEN_VALIDATE_ITEM_TAG_4_VALUE(value); if ( this.FORM_TRIGGER_FAILURE) return; 
 this.formValidationChangedOutput.emit(this.form.valid); 
  
 } 
 async onChange_EVENT_CATEGORY(event:any) { 
 var value = event.target.value; 
 if ((value == null) || (value == '')) 	
 	return;  
    this.FORM_TRIGGER_FAILURE = false;	
 await   this.WHEN_VALIDATE_ITEM_EVENT_CATEGORY(value); if ( this.FORM_TRIGGER_FAILURE) return; 
 this.formValidationChangedOutput.emit(this.form.valid); 
  
 } 
 async onChange_ALARM_COUNT(event:any) { 
 var value = event.target.value; 
 if ((value == null) || (value == '')) 	
 	return;  
    this.FORM_TRIGGER_FAILURE = false;	
 await   this.WHEN_VALIDATE_ITEM_ALARM_COUNT(value); if ( this.FORM_TRIGGER_FAILURE) return; 
 this.formValidationChangedOutput.emit(this.form.valid); 
  
 } 
 async onChange_ALARM_CLASS(event:any) { 
 var value = event.target.value; 
 if ((value == null) || (value == '')) 	
 	return;  
    this.FORM_TRIGGER_FAILURE = false;	
 await   this.WHEN_VALIDATE_ITEM_ALARM_CLASS(value); if ( this.FORM_TRIGGER_FAILURE) return; 
 this.formValidationChangedOutput.emit(this.form.valid); 
  
 } 
 async onChange_ALARM_AREA(event:any) { 
 var value = event.target.value; 
 if ((value == null) || (value == '')) 	
 	return;  
    this.FORM_TRIGGER_FAILURE = false;	
 await   this.WHEN_VALIDATE_ITEM_ALARM_AREA(value); if ( this.FORM_TRIGGER_FAILURE) return; 
 this.formValidationChangedOutput.emit(this.form.valid); 
  
 } 
 async onChange_SERVER_NAME(event:any) { 
 var value = event.target.value; 
 if ((value == null) || (value == '')) 	
 	return;  
    this.FORM_TRIGGER_FAILURE = false;	
 await   this.WHEN_VALIDATE_ITEM_SERVER_NAME(value); if ( this.FORM_TRIGGER_FAILURE) return; 
 this.formValidationChangedOutput.emit(this.form.valid); 
  
 } 
 async onChange_ALARM_GROUP(event:any) { 
 var value = event.target.value; 
 if ((value == null) || (value == '')) 	
 	return;  
    this.FORM_TRIGGER_FAILURE = false;	
 await   this.WHEN_VALIDATE_ITEM_ALARM_GROUP(value); if ( this.FORM_TRIGGER_FAILURE) return; 
 this.formValidationChangedOutput.emit(this.form.valid); 
  
 } 
 async onChange_ALARM_NAME(event:any) { 
 var value = event.target.value; 
 if ((value == null) || (value == '')) 	
 	return;  
    this.FORM_TRIGGER_FAILURE = false;	
 await   this.WHEN_VALIDATE_ITEM_ALARM_NAME(value); if ( this.FORM_TRIGGER_FAILURE) return; 
 this.formValidationChangedOutput.emit(this.form.valid); 
  
 } 
 async onChange_ALARM_MESSAGE(event:any) { 
 var value = event.target.value; 
 if ((value == null) || (value == '')) 	
 	return;  
    this.FORM_TRIGGER_FAILURE = false;	
 await   this.WHEN_VALIDATE_ITEM_ALARM_MESSAGE(value); if ( this.FORM_TRIGGER_FAILURE) return; 
 this.formValidationChangedOutput.emit(this.form.valid); 
  
 } 
 async onChange_ALARM_SHORT_NAME(event:any) { 
 var value = event.target.value; 
 if ((value == null) || (value == '')) 	
 	return;  
    this.FORM_TRIGGER_FAILURE = false;	
 await   this.WHEN_VALIDATE_ITEM_ALARM_SHORT_NAME(value); if ( this.FORM_TRIGGER_FAILURE) return; 
 this.formValidationChangedOutput.emit(this.form.valid); 
  
 }

// For Adding new CODE
  public  grid_som_tabs_codes={};
  public SOM_TABS_CODESConfig!: componentConfigDef;
  public filterCode!: string;
  public showCodeDetails:boolean=false;

// For Attachments and images and svg
public myFiles = [[]];
public filesDeleted = [[]];
public img_gallery = [[]];
public DSP_UPLOADConfig!: componentConfigDef;
public DSP_WEBCAMConfig!: componentConfigDef;
public att_arr = [];
public img_arr = [];
public multiselect_arr = [];
public multiselect_tree_arr = [];
public AttDwnUrl = "";
public uploadimage = false;
public showIcon=true;
public svg_arr = [];
public svg_data = [];



public update_svgicons(formGroup){
  this.showIcon = false;
    for (let i = 0; i < this.svg_arr.length; i++) {
      if (typeof this.form['kendoui_content'] == "undefined")
        this.starServices.convertSvgToKendoSVGIcon (this, formGroup[this.svg_arr[i]], formGroup.svg_name,this.svg_arr[i])
      else
        this.starServices.convertSvgToKendoIcon(this, formGroup[this.svg_arr[i]], formGroup.svg_name,this.svg_arr[i])

      
    }
    
    setTimeout(() => {
      this.showIcon = true;
    });
}
 public async att_img_saveFormCompleted(field_id){
  console.log("att_img_saveFormCompleted:",  field_id, this.form.getRawValue()[field_id])
  let routine = "WHEN_VALIDATE_ITEM_" + field_id;
  await   this[routine](this.form.getRawValue()[field_id]);
}
public getAttWrapper(field){
  
  //console.log("getAtt_data: inside getAttWrapper:field:", field)
   // console.log("getAtt_data: inside getAttWrapper:field:", field, "form.get:", 
     // this.form.get(field).value)
      
  //console.log("getAtt_data:this.form:",this.form, this.form.getRawValue()[field]);
  let val = this.form.getRawValue()[field];
  //console.log("getAtt_data: inside getAttWrapper:field:", field, val)
  let retVal = this.starServices.att_img_getAtt(val,this);
  return retVal;
}

}


