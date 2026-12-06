import { Component, OnInit, Output,Input, EventEmitter, HostListener } from '@angular/core';
import {  scdanimationExpressionScdAefAnimationExpression  ,scdanimationColorSlotScdAcsgAnimationColorSlots  , componentConfigDef} from '@modeldir/model';
import { BreakpointObserver, Breakpoints, BreakpointState } from '@angular/cdk/layout';
import { Subscription } from 'rxjs';
import { starServices } from 'starlib';
import { Starlib1 } from '../../Starlib1';
import { Router } from '@angular/router';
import { StarNotifyService } from '../../../services/starnotification.service';
import { TabAlignment } from '@progress/kendo-angular-layout';
declare function getParamConfig():any;

@Component({

  selector: 'app-scd-anim-color-def',
  templateUrl: './scd-anim-color-def.component.html',
  styleUrls: ['./scd-anim-color-def.component.scss'],
  standalone: false
})
export class ScdAnimColorDefComponent implements OnInit {
  @Output() saveTriggerOutput: EventEmitter<any> = new EventEmitter();
  @Output() formValidationChangedOutput: EventEmitter<boolean> = new EventEmitter();
  constructor(public router: Router,public responsive: BreakpointObserver, private starNotify: StarNotifyService, public starServices: starServices, public starlib1: Starlib1) {
   this.router = router;
  this.title =  this.starServices.getNLS([],"scd_anim_color_def.scd_anim_color_def.component_title","");
    this.componentConfig = new componentConfigDef();
    this.paramConfig = getParamConfig();
  }
  public showToolBar = false;
  public paramConfig; 
  public title = '';
  public isPhonePortrait = false;
  public customerFacing = false;
  public isSearchScreen = false;
  public routineName = "scd_anim_color_def";
  public alignment: TabAlignment = 'start';
  public selectedTab = 2;
  public masterParams;
  public gap: any = {
  	rows: 1,
  	columns: 1,
    };

  public componentConfig: componentConfigDef;

  public form_0_SCD_ANIMATION_EXPRESSION : scdanimationExpressionScdAefAnimationExpression;
  public grid_1_SCD_ANIMATION_COLOR_SLOT : scdanimationColorSlotScdAcsgAnimationColorSlots;
  public  SCD_ANIMATION_EXPRESSIONForm_0Config : componentConfigDef;
  public  hide_comp_1 = false
  public  SCD_ANIMATION_COLOR_SLOTGrid_1Config : componentConfigDef;
  public  hide_comp_2 = false
  public PDFfileName = this.title + ".PDF";
  public routineAuth = "ScdAnimColorDef";

  public ngAfterViewInit() {
    this.starServices.setRTL();
  }
  private componentConfigChangeEvent!: Subscription;
  public compSelector = 'app-scd-anim-color-def';
  public masterKeyNameArr = ["ANIMATION_EXPRESSION_ID","ANIMATION_TYPE","SHAPE_ID"];

  public masterINSERT = 'INSERT_SCD_ANIMATION_EXPRESSION';
  public masterDataSource = 'SCD_ANIMATION_EXPRESSION';
  public showForm=false;
  public showApproveReject:boolean = false;
  public DSP_ORDERSFormConfig: componentConfigDef;
  ngOnInit(): void {
    this.starServices.actOnParamConfig(this, this.routineName );
      this.responsive 
      .observe([Breakpoints.HandsetPortrait]) 
      .subscribe((state: BreakpointState) => { 
      this.isPhonePortrait = false; 
        if (state.matches) { 
       this.isPhonePortrait = true; 
        } 
      }); 
  this.componentConfigChangeEvent = this.starNotify.subscribeEvent<componentConfigDef>('componentConfigDef', componentConfig => {
  	if (componentConfig.eventFrom != this.compSelector) {
  	   if (componentConfig.eventTo.includes(this.compSelector)|| componentConfig.eventTo.includes('any'))  {
  		  this.handleComponentConfig(componentConfig);
  	   }
  	}
   });
    this.initComponents();
  }

  async initComponents(){
    await this.starServices.sleep(200);
    // to stop initial loading remove [executeQueryInput]="form_dsp_template"  from this (parent) html file
   this.SCD_ANIMATION_EXPRESSIONForm_0Config = new componentConfigDef();
   this.SCD_ANIMATION_EXPRESSIONForm_0Config.title = this.starServices.getNLS([],"scd_anim_color_def.scd_anim_color_def.compsTitleID1","Animation Expression");
   this.SCD_ANIMATION_EXPRESSIONForm_0Config.isMaster = true;
   this.SCD_ANIMATION_EXPRESSIONForm_0Config.isSearchScreen = this.isSearchScreen;
   this.SCD_ANIMATION_EXPRESSIONForm_0Config.masterSelector = 'app-scd-anim-color-def';
	if (this.visibleOK_BTNS) 
   	this.SCD_ANIMATION_EXPRESSIONForm_0Config.showToolBar = !this.visibleOK_BTNS; 
   if (typeof this['steps']  !== 'undefined') {
     this.SCD_ANIMATION_EXPRESSIONForm_0Config.queryable = false;
     this.SCD_ANIMATION_EXPRESSIONForm_0Config.removeable = false;
     this.SCD_ANIMATION_EXPRESSIONForm_0Config.updateable = false;
     this.SCD_ANIMATION_EXPRESSIONForm_0Config.navigable = false;
     this.SCD_ANIMATION_EXPRESSIONForm_0Config.insertable = false;
   }
   this.SCD_ANIMATION_COLOR_SLOTGrid_1Config = new componentConfigDef();
   this.SCD_ANIMATION_COLOR_SLOTGrid_1Config.title = this.starServices.getNLS([],"scd_anim_color_def.scd_anim_color_def.compsTitleID2","Animation Color Slot");
   this.SCD_ANIMATION_COLOR_SLOTGrid_1Config.isChild = true;
   this.SCD_ANIMATION_COLOR_SLOTGrid_1Config.masterSelector = 'app-scd-anim-color-def';
   this.SCD_ANIMATION_COLOR_SLOTGrid_1Config.showToolBar = !this.visibleOK_BTNS; 
   if (typeof this['steps']  !== 'undefined') {
     this.SCD_ANIMATION_COLOR_SLOTGrid_1Config.navigable = false;
     //this.SCD_ANIMATION_COLOR_SLOTGrid_1Config.insertable = true;
     //this.SCD_ANIMATION_COLOR_SLOTGrid_1Config.removeable = true;
   }
  }
  public ngOnDestroy(): void {
     // Unsubscribe the event once not needed.
     if (typeof this.componentConfigChangeEvent !== 'undefined') this.componentConfigChangeEvent.unsubscribe();
  }
  public readCompletedHandler( form_SCD_ANIMATION_EXPRESSION) {
    let masterKeyArr = [form_SCD_ANIMATION_EXPRESSION.ANIMATION_EXPRESSION_ID,form_SCD_ANIMATION_EXPRESSION.ANIMATION_TYPE,form_SCD_ANIMATION_EXPRESSION.SHAPE_ID];
    let masterKeyNameArr = ["ANIMATION_EXPRESSION_ID","ANIMATION_TYPE","SHAPE_ID"];
     if (this.isSearchScreen == true) 
	  {
    	this.SCD_ANIMATION_COLOR_SLOTGrid_1Config = new componentConfigDef();
    	this.SCD_ANIMATION_COLOR_SLOTGrid_1Config.formattedWhere  = form_SCD_ANIMATION_EXPRESSION;
    	return;
	  }
    //this.grid_1_SCD_ANIMATION_COLOR_SLOT = new scdanimationColorSlotScdAcsgAnimationColorSlots();
    //for (let i = 0; i< masterKeyNameArr.length; i++){
    //   this.grid_1_SCD_ANIMATION_COLOR_SLOT[masterKeyNameArr[i]] = masterKeyArr[i];
    //}
    this.SCD_ANIMATION_COLOR_SLOTGrid_1Config = new componentConfigDef();
    this.SCD_ANIMATION_COLOR_SLOTGrid_1Config.masterKeyArr =  [form_SCD_ANIMATION_EXPRESSION.ANIMATION_EXPRESSION_ID,form_SCD_ANIMATION_EXPRESSION.ANIMATION_TYPE,form_SCD_ANIMATION_EXPRESSION.SHAPE_ID];
    this.SCD_ANIMATION_COLOR_SLOTGrid_1Config.masterKeyNameArr =  ["ANIMATION_EXPRESSION_ID","ANIMATION_TYPE","SHAPE_ID"];
    this.SCD_ANIMATION_COLOR_SLOTGrid_1Config.masterReadCompleted = true;
   if (typeof this['steps'] !== 'undefined') {
     this.SCD_ANIMATION_COLOR_SLOTGrid_1Config.queryable = false;
     //this.SCD_ANIMATION_COLOR_SLOTGrid_1Config.removeable = true;
     //this.SCD_ANIMATION_COLOR_SLOTGrid_1Config.updateable = true;
   }
  }
  async clearCompletedHandler( form_SCD_ANIMATION_EXPRESSION) {
     //await this.starServices.sleep(200);
    this.SCD_ANIMATION_COLOR_SLOTGrid_1Config = new componentConfigDef();
  }
  public keyNameArr = ["ANIMATION_EXPRESSION_ID","ANIMATION_TYPE","SHAPE_ID"];

  public callreadSavedMaster( ) {
    let masterTable = 'SCD_ANIMATION_EXPRESSION' 
     }
  public sendToMaster(componentConfig){ 
  	this.SCD_ANIMATION_EXPRESSIONForm_0Config = new componentConfigDef(); 
  	this.SCD_ANIMATION_EXPRESSIONForm_0Config = componentConfig; 
 } 
  public sendToOrder(componentConfig){  
  	this.DSP_ORDERSFormConfig = new componentConfigDef();  
  	this.DSP_ORDERSFormConfig = componentConfig;  
    }  
  public closeApproveReject() {
      this.showApproveReject = false;
    }
  public sendToChildren(componentConfig, pageNo){ 
   if ( (pageNo + 1) == 2){
  	this.SCD_ANIMATION_COLOR_SLOTGrid_1Config = new componentConfigDef(); 
  	this.SCD_ANIMATION_COLOR_SLOTGrid_1Config = componentConfig; 
   }
 } 
  public saveCompletedHandler( form_SCD_ANIMATION_EXPRESSION) {
 let key:any = [form_SCD_ANIMATION_EXPRESSION.ANIMATION_EXPRESSION_ID,form_SCD_ANIMATION_EXPRESSION.ANIMATION_TYPE,form_SCD_ANIMATION_EXPRESSION.SHAPE_ID]; 
 if ( key != '') { 
    this.SCD_ANIMATION_COLOR_SLOTGrid_1Config = new componentConfigDef();
    this.SCD_ANIMATION_COLOR_SLOTGrid_1Config.masterSaved = form_SCD_ANIMATION_EXPRESSION;
    this.SCD_ANIMATION_COLOR_SLOTGrid_1Config.masterKeyArr =  [form_SCD_ANIMATION_EXPRESSION.ANIMATION_EXPRESSION_ID,form_SCD_ANIMATION_EXPRESSION.ANIMATION_TYPE,form_SCD_ANIMATION_EXPRESSION.SHAPE_ID];
    this.SCD_ANIMATION_COLOR_SLOTGrid_1Config.masterKeyNameArr =  ["ANIMATION_EXPRESSION_ID","ANIMATION_TYPE","SHAPE_ID"];
  
    this.saveTriggerOutput.emit(form_SCD_ANIMATION_EXPRESSION);
  } 
      }
  public saveCompletedHandler2( event) {
      this.saveTriggerOutput.emit(event)
  }
  public saveTriggerHandler(event){
        }
  @Output() setComponentConfig_Output: EventEmitter<any> = new EventEmitter();
  @Input() public set detail_Input(form: any) {
    if (typeof form !== "undefined")
    {
        this.form_0_SCD_ANIMATION_EXPRESSION = form;
    }
  }

  public validForms =[true,true,true,true,true,true,true]; //length should be number of components
  public formValidationChangedMD(e,fornNum) { //check if any component is not valid and emit screen status
    this.validForms[fornNum-1] = e;
    let formValidation = true;
    for (let i =0; i< this.validForms.length; i++) {
      formValidation = formValidation && this.validForms[i];
    }
    this.formValidationChangedOutput.emit(formValidation)
  }
  public onComponentConfig_Output(ComponentConfig)

	{
		if (typeof ComponentConfig !== 'undefined') {
			this.setComponentConfig_Output.emit(ComponentConfig);
			if (ComponentConfig.hideComponents != null) {
				for (let i = 0; i < 20; i++) {
					let comp_name = 'hide_comp_' + i;
					if (typeof this[comp_name] !== 'undefined') {
						this[comp_name] = false;
					}
				}
				for (let i = 0; i < ComponentConfig.hideComponents.length; i++) {
					let comp = ComponentConfig.hideComponents[i];
					this.selectedTab = comp;
					let comp_name = 'hide_comp_' + comp;
					this[comp_name] = true;
				}
			}
		}
	}
	  @Input() public set setComponentConfig_Input(ComponentConfig: componentConfigDef) {
    this.handleComponentConfig(ComponentConfig);
    } 
    public setSteps(object){
    if (typeof object.steps != 'undefined'){
    		let newSteps=[];
    		for (let i =object.showafter; i<object.steps.length;i++){
    		let key = 'etr_ent_tem_wf.etr_ent_tem_wf.compsTitleID' + (i+ 1);
    		let defaultVal = object.steps[i].label;
    		let val = object.starServices.getNLS([],key ,defaultVal);
    		let rec = {
    	 		label : val,
    	 		compNo : object.steps[i].compNo
    		}
    		console.log('setSteps:',key, val,object.steps[i] ,rec )
    		newSteps.push(rec);
    		}
    	object.steps = newSteps;
   	 }
    }
    public handleComponentConfig(ComponentConfig:any) {
    if (this.paramConfig.DEBUG_FLAG) console.log("ComponentConfig:ScdAnimColorDefComponent:",ComponentConfig);
    if (typeof ComponentConfig !== "undefined"){
       this.componentConfig = this.starServices.setComponentConfig(ComponentConfig, this.componentConfig  );
       if (ComponentConfig.languageChanged != null) { 
           setTimeout(() => {
             this.SCD_ANIMATION_EXPRESSIONForm_0Config = new componentConfigDef();
             this.SCD_ANIMATION_EXPRESSIONForm_0Config.languageChanged = ComponentConfig.languageChanged;
             this.SCD_ANIMATION_EXPRESSIONForm_0Config.title = this.starServices.getNLS([],"scd_anim_color_def.scd_anim_color_def.compsTitleID1","Animation Expression");
             this.SCD_ANIMATION_COLOR_SLOTGrid_1Config = new componentConfigDef();
             this.SCD_ANIMATION_COLOR_SLOTGrid_1Config.languageChanged = ComponentConfig.languageChanged;
             this.SCD_ANIMATION_COLOR_SLOTGrid_1Config.title = this.starServices.getNLS([],"scd_anim_color_def.scd_anim_color_def.compsTitleID2","Animation Color Slot");
           this.setSteps(this);
           }, 500);
       }
  
       this.SCD_ANIMATION_EXPRESSIONForm_0Config = new componentConfigDef();
       this.SCD_ANIMATION_COLOR_SLOTGrid_1Config = new componentConfigDef();
   		
       if (ComponentConfig.masterParams != null) {
              this.SCD_ANIMATION_EXPRESSIONForm_0Config.masterParams = ComponentConfig.masterParams;
              this.SCD_ANIMATION_COLOR_SLOTGrid_1Config.masterParams = ComponentConfig.masterParams;
   		
       }
       if (ComponentConfig.showToolBar != null) {
              this.SCD_ANIMATION_EXPRESSIONForm_0Config.showToolBar = ComponentConfig.showToolBar;
              this.SCD_ANIMATION_COLOR_SLOTGrid_1Config.showToolBar = ComponentConfig.showToolBar;
       }
       if (ComponentConfig.screenTitle != null) {
              this.SCD_ANIMATION_EXPRESSIONForm_0Config.screenTitle = ComponentConfig.screenTitle;
              this.SCD_ANIMATION_COLOR_SLOTGrid_1Config.screenTitle = ComponentConfig.screenTitle;
       }
       if (ComponentConfig.masterSelector != null) {
              this.SCD_ANIMATION_EXPRESSIONForm_0Config.masterSelector = ComponentConfig.masterSelector;
              this.SCD_ANIMATION_COLOR_SLOTGrid_1Config.masterSelector = ComponentConfig.masterSelector;
       }
      if (ComponentConfig.masterSaved != null)//here1
      {
       this.SCD_ANIMATION_EXPRESSIONForm_0Config.masterSaved = ComponentConfig.masterSaved;
      }
      if (ComponentConfig.newRec != null)
      {
       this.SCD_ANIMATION_EXPRESSIONForm_0Config.newRec = ComponentConfig.newRec;
       this.SCD_ANIMATION_COLOR_SLOTGrid_1Config.newRec = ComponentConfig.newRec;
      }
      if (ComponentConfig.clearScreen != null)
      {
       this.SCD_ANIMATION_EXPRESSIONForm_0Config.clearScreen = ComponentConfig.clearScreen;
       this.SCD_ANIMATION_COLOR_SLOTGrid_1Config.clearScreen = ComponentConfig.clearScreen;
	   }
      if ((ComponentConfig.masterKeyArr != null) && (ComponentConfig.masterKeyNameArr != null) )
      {
       if ((ComponentConfig.masterKeyArr.length != 0) && (ComponentConfig.masterKeyNameArr.length != 0) )
       {
         this.SCD_ANIMATION_EXPRESSIONForm_0Config.masterKeyArr = ComponentConfig.masterKeyArr;
         this.SCD_ANIMATION_EXPRESSIONForm_0Config.masterKeyNameArr = ComponentConfig.masterKeyNameArr;
         if (ComponentConfig.masterReadCompleted != null) 
         {
             this.SCD_ANIMATION_EXPRESSIONForm_0Config.masterReadCompleted = ComponentConfig.masterReadCompleted;
          }
         this.SCD_ANIMATION_COLOR_SLOTGrid_1Config.masterKeyArr = ComponentConfig.masterKeyArr;
         this.SCD_ANIMATION_COLOR_SLOTGrid_1Config.masterKeyNameArr = ComponentConfig.masterKeyNameArr;
         if (ComponentConfig.masterReadCompleted != null) 
         {
             this.SCD_ANIMATION_COLOR_SLOTGrid_1Config.masterReadCompleted = ComponentConfig.masterReadCompleted;
          }
       }
      }
    }
  }
   public grid_1_SCD_ANIMATION_COLOR_SLOTOpened = false;
  public  grid_1_SCD_ANIMATION_COLOR_SLOTClose() { 
    this.grid_1_SCD_ANIMATION_COLOR_SLOTOpened = false;  
  }
  public  grid_1_SCD_ANIMATION_COLOR_SLOTOpen() { 
    this.grid_1_SCD_ANIMATION_COLOR_SLOTOpened = true;  
  }
  
 
	public ON_CLICK_OK(event){
    console.log('ON_CLICK_OK: Called');
		this.componentConfig = new componentConfigDef(); 
		this.componentConfig.masterSaved = true;
		this.handleComponentConfig(this.componentConfig); 
    ///
    setTimeout(() => {
      const config = new componentConfigDef();
      config.parentClose = true;  // Should be Close
      // Emit through setComponentConfig_Output
      this.setComponentConfig_Output.emit(config);
     }, 300);
    
	}
	
	public ON_CLICK_CANCEL(event: any): void {
  console.log('ON_CLICK_CANCEL: Called');
  
  // Create a new componentConfig with parentClose = true
  const config = new componentConfigDef();
  config.parentClose = true;
  config.eventFrom = this.compSelector;
  config.eventTo = ['any'];
  
  // Emit through setComponentConfig_Output
  this.setComponentConfig_Output.emit(config);
  
  console.log('ON_CLICK_CANCEL: parentClose emitted to parent');
}
	public  help_1Config : componentConfigDef;
  	public helpOpened = false;
	public ON_CLICK_HELP(event){
    	this.helpOpened = true;
	}
	public visibleOK_BTNS = false;
	
  }
